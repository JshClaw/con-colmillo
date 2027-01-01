/* Con Colmillo: pantallas y controles. */
(() => {
  const M = globalThis.MOTOR, D = globalThis.DATOS, GE = globalThis.GENTE, H = globalThis.HISTORIA, A = globalThis.SONIDO, B = globalThis.BARRIO;
  const P = globalThis.PERSONAJES, O = globalThis.OBJETOS, L = globalThis.TIENDA;
  const $e = document.getElementById('escena');
  $e.innerHTML = '<div id="fondo"></div><div id="capa"></div>';
  const $f = $e.firstChild, $c = $e.lastChild;
  const $ = v => M.dinero(v), c$ = v => M.corto(v);
  const esc = t => String(t).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const S = () => M.estado();
  const q = s => $e.querySelector(s);
  const minus = t => t[0].toLowerCase() + t.slice(1);
  const ella = cara => GE.P[cara]?.g === 'f', mania = (r, cara) => ella(cara) && D.RASGOS[r].nf || D.RASGOS[r].n;

  const U = { modo: 'titulo', tab: 'almacen', sel: null, oferta: 0, saludo: '', frase: '', gesto: '', animo: 'normal', ido: false, res: null, ranura: 1, lote: [], dijo: '', menu: false, vitrina: false, loc: null, est: null, lam: null, pag: null, ganado: null, cine: '', habla: false, seguro: '', fin: '', dicho: null, poner: null, vol: null, epi: false };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let reloj = null, visto = 0, pintadas = 0, pinto = 0;

  /* ---------- guardado ---------- */
  const llave = n => `colmillo-${n}`;
  /** Lee una partida guardada; si viene dañada, cuenta como espacio vacío en vez de tumbar la portada. */
  const leer = n => { try { const s = JSON.parse(localStorage.getItem(llave(n))); return s && M.localDe(s) && D.DIFICULTADES[s.dif] && Number.isFinite(s.efectivo) && s.dia >= 1 && Array.isArray(s.inv) ? s : null; } catch { return null; } };
  function guardar() { try { localStorage.setItem(llave(U.ranura), JSON.stringify(S())); } catch { avisar('No se pudo guardar la partida en este navegador.', 'mal'); } }
  try { const a = JSON.parse(localStorage.getItem('colmillo-ajustes')); for (const k in A.aj) if (a && typeof a[k] === typeof A.aj[k]) A.aj[k] = k === 'volumen' ? M.limitar(a[k], 0, 1) : a[k]; } catch { /* sin ajustes */ }

  /* ---------- escala de la escena ---------- */
  /** Lo que sobra en una ventana más ancha o más alta que la escena se viste de teatrito: columna y cortina a cada lado, vigas arriba y abajo. */
  const alas = !CEL.si && document.body.appendChild(Object.assign(document.createElement('div'), { id: 'alas', innerHTML: '<i></i><i></i><i></i><i></i>' }));
  function medir() {
    if (CEL.si) return CEL.medir($e);
    const a = innerWidth / 1376, b = innerHeight / 768, k = Math.max(a, b) / Math.min(a, b) < 1.012 ? Math.max(a, b) : Math.min(a, b);   // a pantalla completa casi coincide: mejor llenarla que dejar dos rayitas
    $e.style.transform = alas.style.transform = `translate(${(innerWidth - 1376 * k) / 2}px, ${(innerHeight - 768 * k) / 2}px) scale(${k})`;
  }
  addEventListener('resize', medir);

  /* ---------- piezas ---------- */
  const FORMA = 'M14 10L52 5L69 32L63 68L42 98L12 117L27 86L30 60L11 36Z', SOMBRA = 'M52 5L69 32L63 68L42 98L12 117L46 72L48 40Z';
  const colmillo = (cls = '', n = 4) => `<svg class="colmillo ${cls}" viewBox="0 0 80 122" aria-hidden="true">${n === 4 ? `<path d="${FORMA}" fill="#ffc531"/><path d="${SOMBRA}" fill="#d98a0f"/><path d="M22 18L46 14L30 24Z" fill="#fff"/>` : [0, 1, 2, 3].map(i => `<clipPath id="fr${i}"><path d="M-9 ${[-9, 36, 62, 88][i]}L40 ${[-9, 28, 70, 80][i]}L90 ${[-9, 38, 58, 90][i]}L90 ${[36, 56, 88, 130][i]}L40 ${[26, 68, 78, 130][i]}L-9 ${[34, 60, 86, 130][i]}Z"/></clipPath><path clip-path="url(#fr${i})" d="${FORMA}" fill="${i < n ? '#ffc531' : 'rgba(255,240,210,.2)'}"/>`).join('')}<path d="${FORMA}" fill="none" stroke="#1d0b2e" stroke-width="6" stroke-linejoin="round"/></svg>`;
  const boton = (a, t, { x = '', cls = '', off = false, por = '' } = {}) => `<button class="btn ${cls}" data-a="${a}" data-x="${esc(x)}" ${off ? 'disabled' : ''} ${por ? `title="${esc(por)}"` : ''}>${t}${off && por ? `<small>${por}</small>` : ''}</button>`;
  const estrellas = n => `<span class="est" aria-label="${n} de 3 estrellas">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
  /** El color de una pieza: el de su rareza o, si tiene poder propio, el de su magia. */
  const tono = it => it.magia ? D.CLASES[O.clase(it)].c : D.RAREZAS[it.rareza].c;
  const rareza = it => it.magia ? 'Único' : D.RAREZAS[it.rareza].n;

  function trazoModa(cat) {
    const m = M.modaDe(cat); if (Math.abs(m - 1) < 0.02) return '';
    return `<span class="moda ${m > 1 ? 'sube' : 'baja'}">${m > 1 ? '▲' : '▼'} ${D.CATS[cat]} ${m > 1 ? '+' : '−'}${Math.round(Math.abs(m - 1) * 100)} %</span>`;
  }
  function sello(it) {
    if (it.magia) return '';
    if (it.replica) return '<span class="chip gris">Réplica declarada</span>';
    if (it.falso && it.falsoSabido) return '<span class="chip rojo">Es falso</span>';
    if (it.autentico || it.valorSabido) return '<span class="chip verde">Auténtico</span>';
    return '<span class="chip duda">Autenticidad sin confirmar</span>';
  }
  /** Lo que hace un objeto con poder, en claro. */
  function don(it) {
    const k = O.clase(it); if (!k) return '';
    if (!it.magia) return `<p class="don con-${k}"><b>${D.PODERES[k].n}</b>${D.PODERES[k].d}</p>`;
    const t = D.TIPO[it.tipo];
    return `<p class="don con-${k}"><b>${D.CLASES[it.magia].n}${it.limpio ? ', pero ya con limpia' : ''}</b>${t.bueno}${it.limpio ? ' Ahora da la mitad y ya no cobra nada.' : ''}</p>${t.malo && !it.limpio ? `<p class="don malo">${t.malo}</p>` : ''}`;
  }
  function fichaObjeto(it, venta, dudoso) {
    const e = M.estimar(it), t = D.TIPO[it.tipo], k = O.clase(it);
    const chips = [sello(it), it.robado && it.robadoSabido && '<span class="chip rojo">Robado</span>', it.linaje && `<span class="chip azul">${it.linaje}</span>`, it.soplo && '<span class="chip gris">Te lo sopló el gusano</span>',
      dudoso && it.hallazgo && !(it.falso && it.falsoSabido) && '<span class="chip oro">No sabe lo que trae</span>', ...(dudoso ? UB.sirve(it).map(x => `<span class="chip nuevo">${x}</span>`) : [])].filter(Boolean);
    const peso = it.props.length + (k ? 1 : 0) + (it.magia ? 1 : 0) + Math.max(0, chips.length - 3) * .6; // entre más trae escrito, más chico el retrato
    return `<div class="ficha ${peso > 1 ? 'larga' : ''} ${peso > 2.5 ? 'llena' : ''}" style="--r:${tono(it)}">
      <div class="lot"><b>${it.magia ? '✦' : D.TIPOS.indexOf(t) + 1}</b><span>${rareza(it)}</span>${O.pieza(it, '', true)}</div>
      <h2>${esc(M.nombreObjeto(it))}</h2>
      ${it.magia ? '' : `<div class="pips" aria-label="Estado: ${D.ESTADOS[it.estado].n}">${D.ESTADOS.map((_, i) => `<i class="${i <= it.estado ? 'on' : ''}"></i>`).join('')}<span>${D.ESTADOS[it.estado].n}</span></div>`}
      <div class="chips">${chips.join('')}</div>
      ${don(it)}${it.props.map(p => `<p class="hist">${p.k === 'dueno' ? 'Fue ' + esc(M.de(p.t)) : 'Estuvo en ' + esc(p.t)}.</p>`).join('')}
      <div class="valor"><span>${e.exacto ? 'Vale exactamente' : 'Tú le calculas'}</span><b>${e.exacto ? $(e.centro) : `${c$(e.min)} a ${c$(e.max)}`}</b>${trazoModa(t.cat)}</div>
      ${venta || it.costo ? `<p class="costo">${it.costo ? `Te costó ${$(it.costo)}` : 'No te costó nada'}</p>` : ''}
    </div>`;
  }

  /* ---------- barra superior ---------- */
  function hud() {
    const s = S(), f = M.factura(), dias = 7 - M.diaSemana(), p = M.patrimonio(), R = D.REGLAS;
    const k = M.limitar(Math.log10(Math.max(1000, p) / 1000) / Math.log10(R.meta / 1000), 0, 1), corre = !s.infinito && !s.hist.resuelto;
    return `<header class="hud">
      <div class="placa fecha ${corre && R.ultimoDia - s.dia < 15 ? 'urge' : ''}"><b>${R.diasSemana[M.diaSemana()]}</b><span>Día ${s.dia}${corre ? ` de ${R.ultimoDia}` : ''}, semana ${M.semana()}</span></div>
      <div class="placa caja"><span>En caja</span><b id="caja">${$(visto = s.efectivo)}</b></div>
      <div class="placa ${s.efectivo < f.total ? 'alerta' : ''}"><span>${dias === 1 ? 'Hoy se paga' : `Pago en ${dias} días`}</span><b>${$(f.total)}</b></div>
      ${U.modo === 'dia' ? `<div class="placa"><span>Cliente</span><b>${M.limitar(s.hoy.idx, 1, s.hoy.total)} de ${s.hoy.total}</b></div>${s.bar.riv.jug && !B.socios() && !M.enReino() ? `<div class="placa duelo" title="Tratos de esta semana: los tuyos y los de Renata"><span>Contra Renata</span><b>${s.bar.riv.yo + (s.hoy.tratos || 0)} a ${s.bar.riv.ella}</b></div>` : ''}` : ''}
      <div class="hueco"></div>
      <div class="placa meta"><span>Patrimonio: ${c$(p)}</span><i class="barra"><i style="width:${k * 100}%"></i></i><em>El barrio vale ${c$(R.meta)}</em></div>
      <div class="placa rep"><span>${M.reputacion()}</span><i class="aguja"><i style="left:${(s.rep + 100) / 2}%"></i></i><em>Reputación</em></div>
      ${U.modo === 'dia' ? `<button class="ico" data-a="vitrina" title="Ver la bodega">▦<small>${s.inv.length}/${M.tienda().inv}</small></button>` : ''}
      <button class="ico" data-a="menu" title="Menú">≡</button>
    </header>`;
  }
  /** El fondo vive aparte y solo se redibuja cuando cambia, para no cortar sus animaciones.
      cual: 'local' (el tuyo, con tus adornos), 'tienda/<dibujo>', 'lugar/plaza', 'portada' o 'mictlan'. */
  let clave = '';
  function fondo(cls = '', cual = 'local') {
    const s = S(), u = s?.bar?.deco.usa, k = cual === 'local' ? `local/${s ? M.tienda().arte : 0}/${u ? Object.values(u).join() : ''}` : cual;
    if (k !== clave) { const [que, n] = k.split('/'); $f.innerHTML = que === 'portada' ? L.portada() : que === 'mictlan' ? L.mictlan() : que === 'lugar' ? L.lugar(n) : L.tienda(n) + (que === 'local' && u ? L.adornos(u) : ''); clave = k; }
    $f.className = cls; return '';
  }

  /* ---------- título ---------- */
  function pTitulo() {
    const r = [1, 2, 3].map(n => ({ n, s: leer(n) }));
    return `${fondo('', 'portada')}
    <div class="titulo">
      <div class="letrero"><h1 data-t="Con Colmillo">Con Colmillo</h1>${colmillo('grande')}<p>Compra barato, vende caro y no le tiembles ni a la Muerte.</p></div>
      <div class="ranuras">${r.map(({ n, s }) => s ? `<div class="ranura llena"><button data-a="cargar" data-x="${n}"><b>${esc(s.nombre)}</b><span>Día ${s.dia}, ${M.localDe(s).n}</span><span>${$(s.efectivo)} en caja, ${D.DIFICULTADES[s.dif].n.toLowerCase()}</span></button><button class="borrar" data-a="borrar" data-x="${n}" title="Borrar partida">${U.borrar === n ? M.como('¿Segur[o|a]?', s.g) : 'Borrar'}</button></div>`
        : `<div class="ranura"><button data-a="crear" data-x="${n}"><b>Partida nueva</b><span>Espacio ${n} vacío</span></button></div>`).join('')}</div>
    </div>
    ${U.crear ? `<div class="velo"><form class="papel crear" data-f="nueva"><h2>Tu abuelo te dejó el changarro</h2><p>Un puesto de lámina, dos chácharas, un gato que no obedece y una deuda que vence el día ${D.REGLAS.ultimoDia}. No es con el banco.</p>
      <label>¿Cómo te llamas? <input name="nombre" maxlength="18" value="Colmillo" autocomplete="off"></label>
      <div class="quien">${Object.entries(D.NIETOS).map(([k, q], i) => `<label class="dif yo"><input type="radio" name="g" value="${k}" ${i ? '' : 'checked'}><i><img class="si" src="arte/gente/${q.cara}-0-feliz.webp" alt=""><img class="no" src="arte/gente/${q.cara}-0-normal.webp" alt=""></i><b>${q.n}</b><span>${q.d}</span><em>${q.v}</em></label>`).join('')}</div>
      <div class="difs">${Object.entries(D.DIFICULTADES).map(([k, d]) => `<label class="dif"><input type="radio" name="dif" value="${k}" ${k === 'normal' ? 'checked' : ''}><b>${d.n}</b><span>${d.d}</span><em>${$(d.efectivo)} al inicio</em></label>`).join('')}</div>
      <div class="fila"><button type="button" class="btn sec" data-a="cancelar">Volver</button><button class="btn pri">Levantar la cortina</button></div></form></div>` : ''}`;
  }

  /* ---------- láminas: la historia se cuenta como función de títeres ---------- */
  function pLamina() {
    const { id, n } = U.lam, l = H.LAMINAS[id], [donde, gente, texto] = l.hojas[n], ultima = n === l.hojas.length - 1;
    return `${fondo('teatro', donde)}<div class="cine"></div>
    <div class="tablado">${gente.map(([quien, ges, x, k], i) => quien === 'michi' ? `<div class="lam-fig lam-gato" style="left:${x - 270 * k}px;width:${540 * k}px;animation-delay:.6s"><div class="cu">${L.gato(0, false)}</div></div>` : P.svg(quien, 0, ges, 'lam-fig', `left:${x - 270 * k}px;top:${580 - 577 * k}px;width:${540 * k}px;height:${600 * k}px;animation-delay:${.15 + i * .28}s, ${.8 + i * .28}s`)).join('')}</div>
    ${n === 0 ? `<div class="capitulo ${l.n ? '' : 'solo'}">${l.n ? `<span>${l.n}</span>` : ''}<h1>${l.t}</h1></div>` : ''}
    <div class="cartucho"><p>${typeof texto === 'function' ? texto() : texto}</p><div class="cart-b">${l.hojas.length > 1 ? `<span class="puntos" aria-label="Hoja ${n + 1} de ${l.hojas.length}">${l.hojas.map((_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>` : ''}${boton('hoja', ultima ? l.b || 'Empezar' : 'Seguir', { cls: 'pri' })}${boton('saltar', 'Saltar', { cls: 'sec chico' })}</div></div>`;
  }
  /** Cuenta el capítulo pendiente. Regresa false si no hay ninguno. */
  function cuento() {
    const id = S().hist.cola[0]; if (!H.LAMINAS[id]) { S().hist.cola = []; return false; }
    U.lam = { id, n: 0 }; U.modo = 'lamina'; A.fx('hoja'); A.decir(H.LAMINAS[id].hojas[0][3], { tarda: 700 }); pintar(); return true;
  }

  /* ---------- estreno de local ---------- */
  const cambios = (a, b) => [['Bodega', a.inv, b.inv], ['Clientes al día', a.cli, b.cli], ['Tu banda', a.emp, b.emp], ['Piezas de hasta', c$(a.banda[1]), c$(b.banda[1])], ['Renta', c$(a.renta), c$(b.renta)]].filter(([, x, y]) => a === b || x !== y);
  const ventaja = t => `<div class="ventaja">${colmillo()}<p><b>${t.v}</b>Aquí ${t.vd}.</p></div>`;
  function pEstreno() {
    const a = D.TIENDAS[U.est.de], b = D.TIENDAS[U.est.a];
    return `${fondo('')}<div class="tablado">${L.gato(b.arte, false)}</div><div class="cortina"></div>
    <div class="anuncio"><span>¡Estrenas local!</span><h1>${b.n}</h1><p>${b.zona}</p></div>
    <div class="estreno"><p class="lema">${b.lema}</p>${ventaja(b)}
      <div class="tabla">${cambios(a, b).map(([n, x, y]) => `<div><span>${n}</span><em>${x}</em><b>${y}</b></div>`).join('')}</div>
      ${boton('estrenado', 'Abrir el changarro nuevo', { cls: 'pri gordo' })}</div>`;
  }

  /* ---------- mañana ---------- */
  /** La foto del periódico ya viene revelada (herramientas/prensa.py). Armada al momento, con recorte y filtros, el iPhone a veces la pintaba cortada. */
  const prensa = (id, g = 'normal') => `<figure class="foto"><img src="arte/prensa/${id}-${g}.webp" alt="" decoding="sync" draggable="false"></figure>`;
  function pManana() {
    const s = S(), n = s.noticia, hoja = T[U.tab](), m = !s.hist.resuelto && !s.infinito && H.metas().find(x => !x[1]);
    const nota = `<div class="nota"><b>${n.chica[0]}</b><span>${n.chica[1]}</span></div>`, foto = n.chica[2] ? prensa(n.chica[2], n.chica[3]) : '';
    const titular = `<h2>${n.t}</h2><p>${n.b}</p>${s.moda.length ? `<div class="mercado">${s.moda.map(m => `<div>${m.mult > 1 ? 'Sube' : 'Baja'} <b>${D.CATS[m.cat]}</b> <span class="${m.mult > 1 ? 'sube' : 'baja'}">${m.mult > 1 ? '+' : '−'}${Math.round(Math.abs(m.mult - 1) * 100)} %</span><em>${m.hasta - s.dia > 0 ? `hasta el día ${m.hasta}` : 'solo hoy'}</em></div>`).join('')}</div>` : ''}${s.avisos.length ? `<ul class="avisos">${s.avisos.map(a => `<li class="${a.tipo}">${esc(a.t)}</li>`).join('')}</ul>` : ''}`;
    const sigue = s.dia === 1 ? `<div class="consejo">${P.cabeza('abuela', 0, 'feliz')}<p><b>Doña Chelo</b> Aquí te preparas antes de abrir, mij[o|a]. Hoy no hay mucho que hacer: levanta la cortina y a ver si sacaste el colmillo de tu abuelo.</p></div>`
      : m ? `<button class="meta-p" data-a="capitulo">${colmillo('', s.fragmentos.length)}<span><b>Lo que sigue</b>${m[0]}</span></button>` : '';
    const canales = M.ventaja('canal') ? `<div class="canales"><b>${M.estoy('canal') ? 'Hoy amarras la trajinera donde…' : 'Hoy te pones donde…'}</b><span>${Object.entries(D.CANALES).map(([k, c]) => `<button data-a="canal" data-x="${k}" class="btn ${s.hist.canal === k ? 'pri' : 'sec'}" title="${c.d}" aria-pressed="${s.hist.canal === k}">${c.n}</button>`).join('')}</span><em>${D.CANALES[s.hist.canal]?.d || 'Escoge uno: cambia quién llega.'}</em></div>` : '';
    const cab = `<div class="tit-p"><b>El Tlacuache</b><span>${D.REGLAS.diasSemana[M.diaSemana()]}, día ${s.dia}</span></div>`;
    return `${fondo('lejos')}${hud()}
    <div class="manana ${CEL.si && U.per ? 've-per' : ''}">
      ${CEL.si ? `<div class="per-caja"><aside class="periodico">${cab}<div class="plana">${titular}${sigue}</div><div class="plana">${foto}${nota}${canales}</div></aside></div>`
        : `<aside class="periodico">${cab}${titular}${nota}${foto}${sigue}${canales}${boton('abrir', 'Levantar la cortina', { cls: 'pri gordo' })}</aside>`}
      <section class="libro">
        <nav>${CEL.si ? `<button class="tab t-per ${U.per ? 'on' : ''}" data-a="periodico" ${U.per ? 'aria-current="true"' : ''}><u></u><span>Hoy</span></button>` : ''}${UB.tabs().map(([k, n, nuevo]) => `<button class="tab ${U.tab === k && !(CEL.si && U.per) ? 'on' : ''}" data-a="tab" data-x="${k}" ${U.tab === k && !(CEL.si && U.per) ? 'aria-current="true"' : ''}><img src="arte/mueble/u-${k}.webp" alt=""><span>${n}</span>${nuevo ? '<i></i>' : ''}</button>`).join('')}${CEL.si ? boton('abrir', 'Abrir', { cls: 'pri abre' }) : ''}</nav>
        <div class="hoja h-${U.tab} en-${UB.rincon()}" id="hoja">${hoja}</div>
      </section>
    </div>
    ${U.seguro === 'bajar' ? pConfirma() : U.seguro === 'subasta' ? pOlvido() : ''}${U.tab === 'subasta' ? consejoSub() : ''}`;
  }

  function etiquetaInv(it) {
    if (it.empeno) return `<em class="et empeno">Empeño<i>, día ${it.empeno.vence}</i></em>`;
    if (it.trabajo) return `<em class="et trabajo">Listo el día ${it.trabajo.fin}</em>`;
    if (it.falso && it.falsoSabido) return '<em class="et falso">Falso</em>';
    if (it.robado && it.robadoSabido) return '<em class="et falso">Robado</em>';
    const p = UB.sirve(it, true)[0]; if (p) return `<em class="et para">${p}</em>`;
    const k = O.clase(it); return k ? `<em class="et con-${k}">${D.CLASES[k].n}</em>` : '';
  }
  const celda = (it, a = 'sel', on = false) => `<button class="celda ${on ? 'on' : ''}" data-a="${a}" data-x="${it.id}" style="--r:${tono(it)}" title="${esc(M.nombreObjeto(it))}, ${rareza(it).toLowerCase()}">${O.pieza(it)}<span>${c$(M.estimar(it).centro)}</span>${etiquetaInv(it)}</button>`;

  /** Lo que se le nota a cada quien en una subasta: letrero, color y gesto. */
  const CARITA = { todo: ['Va con todo', 'si', 'feliz'], duda: ['Ya lo duda', 'casi', 'piensa'], nada: ['Cara de palo', 'no', 'normal'], tope: ['Se rajó', 'ya', 'enojo'], susto: ['¡Se espantó!', 'ya', 'enojo'], harto: ['Se hartó', 'ya', 'enojo'], pirata: ['¡Es pirata!', 'ya', 'enojo'], nolate: ['No le late', 'ya', 'normal'] };
  function postor(u, r, fin) {
    const venta = u.tipo === 'venta', gana = u.lider === r.nombre, k = M.seLeNota(r), x = !U.enSubasta && !u.n && !fin && M.seVe(r);
    const [t, c, g] = fin && gana ? ['¡Se la llevó!', 'si', 'feliz'] : fin && !r.fuera ? ['Ni modo', 'ya', 'enojo'] : !U.enSubasta && !u.n && !fin ? [x === 'coleccionista' ? 'Colecciona' : x ? mania(x, r.cara) : '¿?', 'no', 'normal'] : venta && k === 'todo' ? ['¡La quiere!', 'si', 'feliz'] : venta && !fin && k === 'tope' ? ['Mirando', 'no', 'normal'] : CARITA[k];
    return `<div class="${gana ? 'on' : ''} s-${c}">${P.cabeza(r.cara, 0, g)}<span>${r.nombre}</span><u>${t}</u></div>`;
  }
  /** Una subasta corriendo: a la izquierda lo que se vende; a la derecha quién la quiere, en cuánto va y qué puedes hacer. */
  function enVivo(u) {
    const s = S(), venta = u.tipo === 'venta', alm = u.tipo === 'almacen', it = venta ? M.enVenta() || u.out.at(-1).item : u.items[0], tuya = u.lider === 'tu', fin = u.estado !== 'abierta', r = venta && fin && u.out.at(-1), com = M.comision();
    const cuenta = ['¿Quién da más?', 'A la una…', 'A las dos…'][Math.min(2, u.silencio)], cab = M.espacio(), apretado = cab >= (u.items?.length || 0) ? '' : `<small>${cab > 0 ? `Te caben ${cab} de ${u.items.length}: lo demás se remata` : 'Tu bodega está llena: lo que ganes se remata'}</small>`;
    const estrella = r ? r.queda ? ['Nadie se la llevó', $(u.precio), 'Regresa a tu bodega'] : ['Se vendió en', $(r.bruto), `Se la llevó ${esc(r.quien)}`]
      : [u.lider ? fin ? 'Se vendió en' : tuya ? 'Vas ganando con' : `${esc(u.lider)} ofrece` : 'Precio de salida', $(u.precio), fin ? '' : U.enSubasta ? U.dijo || cuenta : u.n ? 'La dejaste a medias' : 'Aún no empieza'];
    const gana = Math.round(u.precio * (1 - com)) - (it.costo || 0), paso = M.sube();
    const abajo = venta ? fin ? `<p class="fin-sub">${r.queda ? U.dijo || { retirada: 'La guardaste para después.' }[u.estado] || 'Nadie alzó la mano.' : `${com ? 'Ya sin la comisión, ' : ''}${r.ganancia >= 0 ? com ? 'ganaste' : 'Ganaste' : com ? 'perdiste' : 'Perdiste'} ${$(Math.abs(r.ganancia))}.`}</p>${boton('siguePieza', u.i + 1 < u.cola.length ? 'Siguiente pieza' : 'Ver cómo te fue', { cls: 'pri' })}`
        : U.enSubasta ? `<div class="fila tres">${boton('vendida', `¡Vendida!${u.lider ? `<small>${gana >= 0 ? 'Ganas' : 'Pierdes'} ${$(Math.abs(gana))}</small>` : ''}`, { cls: 'pri', off: !u.lider, por: u.lider ? '' : 'Nadie ha ofrecido' })}${boton('pideMas', `Pedir ${$(M.pedido())}<small>Se te pueden ir</small>`, { off: !u.lider })}${boton('retira', 'Retirar', { cls: 'sec' })}</div>`
        : boton('empezarSubasta', 'Seguir la subasta', { cls: 'pri' })
      : fin ? `<p class="fin-sub">${tuya ? '¡Es tuyo! Ya está en tu bodega.' : u.lider ? `Se lo llevó ${esc(u.lider)}.` : 'Nadie pujó.'}</p>${U.perdidos?.length ? `<p class="fin-sub">No cupo todo. Remataste: ${U.perdidos.map(p => `${esc(p.n)} (${$(p.v)})`).join(', ')}.</p>` : ''}`
        : U.enSubasta ? `<div class="fila">${[[1, `Subir a ${$(paso)}`], [D.REGLAS.salto, `Saltar a ${$(M.sube(D.REGLAS.salto))}<small>Espanta a los que dudan</small>`]].map(([k, t]) => { const caro = M.sube(k) > s.efectivo; return boton('pujar', caro && !tuya ? t.split('<')[0] : t, { x: k, cls: k === 1 ? 'pri' : '', off: tuya || caro, por: !tuya && caro ? 'No te alcanza' : '' }); }).join('')}</div>`
        : boton('empezarSubasta', `${u.n ? 'Seguir en la subasta' : 'Entrar a la subasta'}${paso > s.efectivo && !tuya ? '' : apretado}`, { cls: 'pri', off: !tuya && paso > s.efectivo, por: `La primera puja es de ${$(paso)} y traes ${$(s.efectivo)}` });
    return `<h2>${venta ? `Tu pieza, en subasta${u.cola.length > 1 ? ` <small>${u.i + 1} de ${u.cola.length}</small>` : ''}` : alm ? `Bodega abandonada <small>${u.items.length} objetos, a ciegas</small>` : 'Subasta de una pieza'}</h2>
      <div class="sub ${venta ? 'vende' : ''}"><div class="sub-izq">${alm ? `<div class="bultos b${u.items.length}">${u.items.map((i, k) => `<div class="bulto ${fin ? 'ver' : ''}" style="--r:${tono(i)}">${O.pieza(i)}<span>${fin ? esc(M.nombreObjeto(i)) : k < 2 ? D.ESTADOS[i.estado].n : '¿?'}</span></div>`).join('')}</div>${fin ? '' : '<p>Solo ves siluetas y el estado de dos piezas. Puede haber falsos.</p>'}` : fichaObjeto(it, venta)}</div>
      <div class="sub-der"><div class="rivales">${u.rivales.map(x => postor(u, x, fin)).join('')}${venta ? '' : `<div class="${tuya ? 'on' : ''}">${colmillo()}<span>Tú</span></div>`}</div>
        <div class="puja"><span>${estrella[0]}</span><b>${estrella[1]}</b><em>${estrella[2]}</em></div>
        ${abajo}</div></div>`;
  }
  const comoTeFue = (out, com) => `<h2>${out.some(r => !r.queda) ? '¡Se va, se va, se fue!' : 'Nadie se animó'}</h2><div class="resub" style="--n:${out.length}">${out.map(r => `<div>${O.pieza(r.item, '', true)}<b>${esc(M.nombreObjeto(r.item))}</b>${r.queda ? '<span>No se vendió</span><span>Sigue en tu bodega</span>' : `<span>Se vendió en ${$(r.bruto)}</span><span class="${r.ganancia >= 0 ? 'sube' : 'baja'}">${r.ganancia >= 0 ? 'Ganaste' : 'Perdiste'} ${$(Math.abs(r.ganancia))}${com ? ' tras la comisión' : ''}</span>`}</div>`).join('')}</div>`;
  /** La primera vez, Doña Chelo explica cómo se juega. Mientras habla, la subasta espera. */
  function consejoSub() {
    const s = S(), u = s?.subasta; if (!U.enSubasta || U.modo !== 'manana' || u?.estado !== 'abierta') return '';
    const v = u.tipo === 'venta', k = v ? 't_vende' : 't_puja'; if (s.enc.f[k]) return '';
    return chelo(k, v ? 'Aquí mandas tú, mij[o|a]: le cierras al que va ganando o le pides más. Nomás no le jales de más al que ya lo duda, que se te va.' : 'Fíjate en las caras, mij[o|a]. Al que ya lo duda lo espantas con un buen salto. Al que va con todo no le saltes, que se pica.', true);
  }
  /** La subasta que se te está pasando: ni te has asomado, o la dejaste a medias. */
  function olvido() {
    M.sigueAhi(); const s = S(), u = s.subasta; if (!u || u.hecha) return '';
    const v = u.tipo === 'venta', puede = v ? !!u.cola || M.libres().length : u.lider === 'tu' || M.sube() <= s.efectivo;
    return !puede ? '' : (v ? u.cola : u.n) ? 'medias' : u.vista ? '' : u.tipo;
  }
  function pOlvido() {
    const u = S().subasta, k = olvido(); if (!k) return '';
    return `<div class="velo"><div class="papel confirma"><h2>${k === 'medias' ? 'Dejaste la subasta a medias' : 'Hoy hay subasta'}</h2><p>${k === 'medias' ? 'Si abres la tienda, ya no puedes volver.' : k === 'venta' ? `Vinieron ${u.caras.length} compradores y puedes venderles hasta tres piezas. Si abres la tienda, se van.` : `${k === 'normal' ? `Se vende: ${esc(M.nombreObjeto(u.items[0]))}` : `Se remata una bodega con ${u.items.length} objetos`}. Sale en ${$(u.precio)}. Si abres la tienda, te la pierdes.`}</p><div class="fila">${boton('abrir', 'Abrir de todos modos', { x: 'si', cls: 'sec' })}${boton('irSubasta', 'Ir a la subasta', { cls: 'pri' })}</div></div></div>`;
  }

  /** En el celular no caben 17 numeritos para el dedo: la libreta se hojea para atrás y para adelante. */
  const pasa = (l, p) => { const i = l.indexOf(p), b = (x, t) => x ? `<button data-a="pagina" data-x="${x.id}" title="${t}"><i></i></button>` : '<span></span>'; return p ? `<nav>${b(l[i - 1], 'Hoja anterior')}<em>Hoja ${H.PAGINAS.indexOf(p) + 1} de ${H.PAGINAS.length}</em>${b(l[i + 1], 'Hoja siguiente')}</nav>` : ''; };
  const T = {
    diario: () => UB.hojas.diario(T.capitulo), encargos: () => UB.hojas.encargos(), vitrina: () => UB.hojas.vitrina(), enfrente: () => UB.hojas.enfrente(), local: () => UB.hojas.local(T.locales, T.casa), catalogo: () => UB.hojas.catalogo(T.cartas, T.logros),
    /* el diario del abuelo: en qué va la historia, quién te debe un favor y sus hojas sueltas */
    capitulo() {
      const s = S(), h = s.hist, l = H.LAMINAS['cap' + h.cap], faltan = D.REGLAS.ultimoDia - s.dia, fav = h.favores;
      const hojas = H.PAGINAS.filter(p => h.pag.includes(p.id)), p = hojas.find(x => x.id === U.pag) || H.PAGINAS.find(x => x.id === h.pag[h.pag.length - 1]) || hojas[0];
      const fin = h.resuelto && H.FINALES[h.resuelto];
      return `<div class="diario"><div class="plan">
        ${fin ? `<h2>${fin.t}</h2><p>El pagaré ya no existe. Lo que sigue lo escribes tú.</p>` : s.infinito ? '<h2>Sin prisa</h2><p>Aquí ya nadie te cobra el barrio. Vende a gusto.</p>'
        : `<h2><small>${l.n}</small>${l.t}</h2>
          <ul class="metas">${H.metas().map(([t, ya]) => `<li class="${ya ? 'ya' : ''}">${t}</li>`).join('')}</ul>
          <div class="plazo ${faltan < 15 ? 'urge' : ''}"><b>${faltan}</b><span>${faltan === 1 ? 'día' : 'días'} para que la Muerte cobre el pagaré</span></div>`}
        <h3>Quién te debe un favor</h3>
        <div class="testigos">${fav.map(x => `<span title="${esc(GE.P[x].n)}">${P.cabeza(x)}<em>${esc(GE.P[x].n.replace(/^(Un|La|El) /, ''))}</em></span>`).join('')}${fav.length < 7 ? '<span class="nadie"></span>'.repeat(7 - fav.length) : ''}</div>
        ${fav.length ? '' : `<p class="pie">${!s.enc.vistos.anselmo2 ? 'En el barrio espantan, pero con educación. Si entra alguien raro y el gato se esconde, trátalo bien.' : 'Si un dios se asoma, quédate en paz con él. A la hora de la hora son tus testigos.'}</p>`}
        ${H.puedeBajar() ? boton('preguntaBajar', 'Bajar al Mictlán', { cls: 'pri gordo' }) : ''}
      </div>
      <div class="libreta">${p ? `<h2>${p.t}</h2><p>${esc(typeof p.x === 'function' ? p.x() : p.x)}</p>` : ''}${CEL.si ? pasa(hojas, p) : `<nav>${H.PAGINAS.map((x, i) => h.pag.includes(x.id) ? `<button data-a="pagina" data-x="${x.id}" class="${x === p ? 'on' : ''}" title="${esc(x.t)}">${i + 1}</button>` : `<span title="Todavía no aparece">${i + 1}</span>`).join('')}</nav>`}</div></div>`;
    },
    almacen(solo) {
      const s = S(), it = M.buscar(U.sel) || s.inv[0]; if (it) U.sel = it.id;
      const vac = M.tienda().inv - s.inv.length;
      if (!s.inv.length) return `<div class="aviso-t"><h2>La bodega está pelona</h2><p>Compra algo hoy: sin mercancía, nadie tiene qué comprarte. Ni el gato se quedó.</p></div>`;
      const tr = (que, t, quien) => { const e = M.libreDe(quien), hay = M.empleado(quien); const no = !hay ? `Contrata un ${D.EMPLEADOS[quien].n.toLowerCase()}` : !e ? 'Está ocupado' : it.empeno ? 'Está empeñado' : it.trabajo ? 'Ya está en trabajo' : que === 'restaurar' && it.estado === 4 ? 'Ya está impecable' : que === 'peritar' && it.valorSabido ? 'Ya sabes su valor' : que === 'falsificar' && (it.props.length > 1 || it.historiaFalsa || it.replica) ? 'No se le puede agregar' : s.efectivo < M.costoTrabajo(que, it) ? 'No te alcanza' : ''; return boton('trabajo', `${t} (${c$(M.costoTrabajo(que, it))})`, { x: `${que},${it.id}`, cls: 'chico', off: !!no, por: no }); };
      const limpia = () => { const c = M.costoLimpia(it), no = !M.empleado('hipnotista') ? 'Contrata un curandero' : it.empeno ? 'Está empeñado' : it.trabajo ? 'Está en trabajo' : s.efectivo < c ? 'No te alcanza' : ''; return boton('limpiar', `Hacerle una limpia (${c$(c)})`, { x: it.id, cls: 'chico', off: !!no, por: no }); };
      const caben = Math.max(M.tienda().inv, s.inv.length), col = caben <= 9 ? 3 : caben <= 12 || caben === 16 ? 4 : caben <= 20 ? 5 : 6;   // las casillas llenan la pared, sean seis o treinta
      return `<div class="inv"><div><h2>Bodega <small>${s.inv.length} de ${M.tienda().inv}</small></h2><div class="rejilla casillero" style="--c:${col};--f:${Math.ceil(caben / col)}">${s.inv.map(i => celda(i, 'sel', i === it)).join('')}${'<div class="celda vacia"></div>'.repeat(Math.max(0, Math.min(vac, 30)))}</div></div>
      <div class="detalle rollo">${fichaObjeto(it)}
      ${it.empeno ? `<p class="costo">Prestaste ${$(it.empeno.monto)}. Si vuelven a más tardar el día ${it.empeno.vence}, te pagan ${$(it.empeno.pago)}; si no, es tuyo.</p>` : ''}
      ${solo ? '' : `<div class="acciones">${M.maldito(it) ? limpia() : ''}${it.magia ? '' : tr('restaurar', 'Restaurar', 'restaurador')}${tr('peritar', 'Peritar', 'experto')}${it.magia ? '' : tr('falsificar', 'Inventarle historia', 'falsificador')}
        ${it.falso && it.falsoSabido && !it.empeno && !it.trabajo ? boton('replica', 'Declararlo réplica', { x: it.id, cls: 'chico' }) + boton('reportar', 'Entregarlo y ganar reputación', { x: it.id, cls: 'chico' }) : ''}
        ${it.robado && it.robadoSabido && !it.trabajo ? boton('entregar', 'Devolverlo a la policía', { x: it.id, cls: 'chico' }) : ''}</div>`}</div></div>`;
    },
    habilidades() {
      const s = S(), f = M.fama();
      return `<div class="cab-m"><h2>Mañas del oficio <small>Tu fama: ${f.n}${f.sig ? `, te falta${f.sig - f.puntos === 1 ? ' 1 punto' : `n ${f.sig - f.puntos} puntos`} para subir` : ''}</small></h2><p>${CEL.si ? `${s.habHoy ? 'Ya practicaste hoy' : 'Sube una por mañana'}. Los turquesa los suma tu gente.` : `${s.habHoy ? 'Ya practicaste hoy. Mañana puedes subir otra.' : 'Puedes subir una cada mañana. Con más fama llega gente más picuda y el banco te presta más.'} Los colmillos turquesa los suman tu gente y tus objetos de la suerte.`}</p></div>
      <div class="habs">${Object.entries(D.HABILIDADES).map(([k, h]) => { const c = M.costoHab(k), b = M.bono(k); return `<div class="hab"><img src="arte/mueble/m-${k}.webp" alt=""><div><b>${h.n}</b><span>${h.d}</span></div>
        <div class="nivel" aria-label="Nivel ${s.hab[k]}${b ? ` más ${b} de ayuda` : ''}">${Array.from({ length: 12 }, (_, i) => `<i class="${i < s.hab[k] ? 'on' : i < s.hab[k] + b ? 'bono' : i >= 9 ? 'extra' : ''}"></i>`).join('')}</div>
        ${c == null ? '<em>Al máximo</em>' : boton('hab', `Practicar (${$(c)})`, { x: k, cls: 'chico', off: s.habHoy || s.efectivo < c, por: s.habHoy ? 'Mañana' : s.efectivo < c ? 'No te alcanza' : '' })}</div>`; }).join('')}</div>`;
    },
    personal() {
      const s = S(), max = M.tienda().emp;
      const f = (e, mio) => `<div class="emp ${mio ? 'mio' : 'volante'}">${P.cabeza(e.cara, e.variante)}<div><b>${D.EMPLEADOS[e.tipo][(e.g || GE.P[e.cara]?.g) === 'f' ? 'nf' : 'n']} ${estrellas(e.est)}</b><span>${esc(e.nombre)}, ${$(e.sueldo)} por semana</span><p>${D.EMPLEADOS[e.tipo].d}</p></div><div class="bts">${mio ? `${e.tipo === 'cazador' ? (e.viaje ? `<em>Vuelve el día ${e.viaje.fin}</em>` : boton('viaje', `Mandar de viaje (${c$(M.costoViaje())})`, { x: e.id, cls: 'chico', off: s.efectivo < M.costoViaje(), por: s.efectivo < M.costoViaje() ? 'No te alcanza' : '' })) : ''}${boton('despedir', U.despide === e.id ? '¿Segur[o|a]?' : 'Despedir', { x: e.id, cls: 'chico sec' })}` : boton('contratar', 'Contratar', { x: e.id, cls: 'chico', off: s.emp.length >= max, por: s.emp.length >= max ? 'Sin lugar' : '' })}</div></div>`;
      const caben = max - s.emp.length;   // el marco vacío: cuántos lugares te quedan
      return `<div class="equipo"><h2>Tu banda <small>${s.emp.length} de ${max}</small></h2><div class="rollo">${s.emp.map(e => f(e, true)).join('')}${caben > 0 ? `<div class="emp mio libre"><span class="cabeza"></span><div><b>${caben === 1 ? 'Cabe uno más' : `Caben ${caben} más`}</b>${s.emp.length ? '' : '<p>Andas de llaner[o|a] solitari[o|a]. Un maistro mil usos barato suele pagarse solo.</p>'}</div></div>` : ''}</div></div>
      <div class="chamba"><h2>Buscan chamba <small>Cada lunes cae gente nueva</small></h2><div class="rollo">${s.candidatos.length ? s.candidatos.map(e => f(e, false)).join('') : '<p class="nota-c">Ya contrataste a todos los de esta semana.</p>'}</div></div>`;
    },
    /* la subasta: comprar una pieza o una bodega a ciegas y, los sábados, vender lo tuyo pieza por pieza */
    subasta() {
      const s = S(), u = s.subasta, com = Math.round(M.comision() * 100), otra = M.anuncio();
      const telon = (t, p) => `<div class="letrero-s"><h2>${t}</h2><p>${p}</p></div>`;
      if (!u) return telon('Hoy no hay subasta', otra || (s.dia < 4 ? 'Empiezan a invitarte a partir del día 4.' : 'Algunas mañanas se subastan objetos o bodegas abandonadas. Los sábados puedes vender tus piezas.'));
      if (u.tipo !== 'venta') return enVivo(u); M.sigueAhi();
      if (u.hecha) return u.out?.length ? comoTeFue(u.out, com) : telon('La subasta de hoy ya terminó', otra || 'El próximo sábado hay otra.');
      if (u.cola) return enVivo(u);
      const l = M.libres(), no = s.inv.filter(i => !l.includes(i)); U.lote = U.lote.filter(id => l.some(i => i.id === id));   // si ya le diste otro uso a una pieza, deja de estar elegida
      if (!l.length) return telon('No tienes qué subastar', `Hoy se vende en subasta, pero ${no.length ? `lo que tienes está ${[no.some(i => i.empeno) && 'empeñado', no.some(i => i.trabajo) && 'en el taller'].filter(Boolean).join(' o ')}` : 'tu bodega está vacía'}. Guarda algo para el próximo sábado.`);
      const pieza = i => { const k = U.lote.indexOf(i.id), f = u.caras.filter(c => M.seLoPone(c, i)); return celda(i, 'lote', k >= 0).replace('</button>', `${f.length ? `<i class="fans">${f.map(c => P.cabeza(c)).join('')}</i>` : ''}${k >= 0 ? `<b class="turno">${k + 1}</b>` : ''}</button>`); };
      return `<h2>Subasta de venta <small>${com ? `La casa cobra ${com} %` : 'Es en tu local: no pagas comisión'}</small></h2>
      <div class="vinieron">${u.caras.map(c => { const x = M.seVe({ cara: c, cubre: u.cubre[c] }); return `<div>${P.cabeza(c)}<p><b>${GE.P[c].n}</b>${x ? mania(x, c) : 'No se le nota nada'}</p></div>`; }).join('')}</div>
      <div class="rejilla ancha rollo">${l.map(pieza).join('')}${no.map(i => celda(i, 'nada').replace('class="celda', 'disabled class="celda ocupada')).join('')}</div>
      <div class="fila">${l.some(i => u.caras.some(c => M.seLoPone(c, i))) ? '<p>La carita te dice a quién le gusta esa pieza.</p>' : ''}${boton('venderLote', U.lote.length ? `Subastar ${U.lote.length} ${U.lote.length === 1 ? 'pieza' : 'piezas'}` : 'Elige hasta tres piezas', { cls: 'pri', off: !U.lote.length })}</div>`;
    },
    banco() {
      const s = S(), tope = M.topePrestamo(), invs = s.inversiones.length, pres = s.prestamos.length;
      const op = [0.25, 0.5, 1].map(k => M.redondear(tope * k)).filter((v, i, a) => v > 0 && v <= tope && a.indexOf(v) === i);
      const cant = [0.1, 0.25, 0.5].map(k => M.redondear(s.efectivo * k)).filter(v => v >= 20);
      U.monto = cant.includes(U.monto) ? U.monto : cant[0];
      return `<h2>Banco El Cochinito <small>Préstamos o inversiones, no ambos a la vez</small></h2><div class="banco">
      <div class="ventanilla"><h3>Préstamos</h3><div class="ven-c"><p>Se pagan solos a las ${D.REGLAS.semanasPrestamo} semanas con ${D.REGLAS.interes * 100} % de interés. Tu tope por fama es ${$(D.TOPE_PRESTAMO[M.fama().i])}.</p>
        ${s.prestamos.map(p => `<div class="linea"><span>Debes ${$(p.debe)}, vence el día ${p.vence}</span>${boton('pagarP', 'Pagar ya', { x: p.id, cls: 'chico', off: s.efectivo < p.debe, por: s.efectivo < p.debe ? 'No te alcanza' : '' })}</div>`).join('')}
        ${invs ? '<p><em>Cancela tus inversiones para pedir prestado.</em></p>' : pres >= 5 ? '<p><em>Ya tienes 5 préstamos.</em></p>' : op.length ? `<div class="fila izq">${op.map(v => boton('prestamo', `Pedir ${$(v)}`, { x: v, cls: 'chico' })).join('')}</div>` : '<p><em>Llegaste a tu tope.</em></p>'}</div></div>
      <div class="ventanilla"><h3>Inversiones</h3><div class="ven-c"><p>Regresan en ${D.REGLAS.semanasInversion} semanas. Si cancelas antes, recuperas solo lo que metiste.</p>
        ${s.inversiones.map(i => `<div class="linea"><span>${$(i.monto)}, ${D.INVERSIONES[i.riesgo].n.toLowerCase()}, día ${i.vence}</span>${boton('cancelarI', 'Cancelar', { x: i.id, cls: 'chico sec' })}</div>`).join('')}
        ${pres ? '<p><em>Liquida tus préstamos para invertir.</em></p>' : invs >= 5 ? '<p><em>Ya tienes 5 inversiones.</em></p>' : cant.length ? `<div class="fila izq">${cant.map(v => `<button class="mon ${U.monto === v ? 'on' : ''}" data-a="monto" data-x="${v}">${$(v)}</button>`).join('')}</div>
        ${Object.entries(D.INVERSIONES).map(([k, r]) => `<div class="linea"><span><b>${r.n}</b> ${r.d}</span>${boton('invertir', `Invertir ${c$(U.monto)}`, { x: k, cls: 'chico' })}</div>`).join('')}` : '<p><em>Necesitas más efectivo.</em></p>'}</div></div></div><img class="cochi" src="arte/mueble/u-banco.webp" alt="">`;
    },
    locales() {
      const s = S(), sig = M.proximo(), i = U.loc ?? (sig < 0 ? s.tienda : sig), t = D.TIENDAS[i], aqui = D.TIENDAS[s.tienda], p = M.puedeMudar(i), c = M.costoMudanza(i);
      return `<div class="locales"><div class="lista-l">${D.TIENDAS.map((x, k) => k !== s.tienda && !M.sabeDe(k) ? '' : `<button class="loc ${k === i ? 'on' : ''} ${x.reino ? 'reino' : ''}" data-a="loc" data-x="${k}">${L.mini(x.arte)}<span><b>${x.n}</b>${k === s.tienda ? '<em>Estás aquí</em>' : M.costoMudanza(k) >= 0 ? c$(M.costoMudanza(k)) : `Te regresan ${c$(-M.costoMudanza(k))}`}</span></button>`).join('')}</div>
      <div class="ver-l">${L.vista(t.arte)}<div class="rotulo-l"><b>${t.n}</b><span>${t.zona}</span></div>
        <p class="lema">${t.lema}</p>
        <div class="abajo-l">${ventaja(t)}
        <div class="tabla">${i === s.tienda ? cambios(t, t).map(([n, , y]) => `<div><span>${n}</span><b>${y}</b></div>`).join('') : cambios(aqui, t).map(([n, x, y]) => `<div><span>${n}</span><em>${x}</em><b>${y}</b></div>`).join('')}</div></div>
        ${p === 'aqui' ? '<p class="pie">Este es tu local. Las ventajas de los anteriores se quedan contigo.</p>' : boton('mudar', c >= 0 ? `Mudarme por ${$(c)}` : `Bajar de local (recibes ${$(-c)})`, { x: i, cls: 'pri', off: p !== 'ok', por: { notario: 'Piden contrato ante notario', tramite: `El contrato sale el día ${s.hist.contrato}`, fondos: `Te faltan ${$(c - s.efectivo)}`, espacio: 'No cabe tu mercancía', personal: 'No cabe tu equipo' }[p] || '' })}
      </div></div>`;
    },
    casa() {
      const s = S();
      return `<h2>Mi casa <small>No dan ventajas, pero cuentan para tu patrimonio</small></h2><div class="lujos">${D.LUJOS.map(l => `<div class="lujo ${s.lujos.includes(l.id) ? 'mio' : ''}"><img src="arte/mueble/l-${l.id}.webp" alt=""><p><b>${l.n}</b>${l.d}</p>${s.lujos.includes(l.id) ? '<em>Es tuyo</em>' : boton('lujo', `Comprar (${c$(l.costo)})`, { x: l.id, cls: 'chico', off: s.efectivo < l.costo, por: s.efectivo < l.costo ? 'No te alcanza' : '' })}</div>`).join('')}</div>`;
    },
    cartas() {
      const s = S(), tuvo = s.mag.tuvo, n = Object.keys(s.catalogo).filter(k => !D.TIPO[k]?.clase).length, sabe = x => x.clase ? tuvo[x.id] != null : s.catalogo[x.id] != null;
      const todos = [...D.TIPOS, ...D.MAGICOS], t = D.TIPO[U.dato] && sabe(D.TIPO[U.dato]) ? D.TIPO[U.dato] : todos.find(sabe);
      const carta = (x, i) => { const ya = sabe(x), r = s.catalogo[x.id]; return `<button class="celda ${ya ? '' : 'nd'} ${t?.id === x.id ? 'on' : ''}" ${ya ? '' : 'disabled'} data-a="dato" data-x="${x.id}" style="--r:${!ya ? '#e9d6aa' : x.clase ? D.CLASES[x.clase].c : D.RAREZAS[r].c}" title="${ya ? esc(x.nombres[0]) : 'Sin descubrir'}"><em class="num">${x.clase ? '✦' : i + 1}</em>${O.svg(x.id, '', x.clase ? 4 : ya && r >= 4 ? 5 : 3)}</button>`; };
      return `<h2>Tu tabla de lotería <small>${n} de ${D.TIPOS.length} cartas${n === D.TIPOS.length ? '. ¡Buenas!' : ''}</small></h2><div class="cat"><div class="rollo">
        <div class="guia">${D.RAREZAS.map(r => `<span style="--r:${r.c}">${r.n}</span>`).join('')}</div>
        <div class="rejilla cat-r">${D.TIPOS.map(carta).join('')}</div>
        <h3>Los que tienen poder <small>${Object.keys(tuvo).length} de ${D.MAGICOS.length}</small></h3><div class="rejilla cat-r">${D.MAGICOS.map(carta).join('')}</div></div>
      <div class="dato">${t ? `<b>${esc(t.nombres[0])}</b><p>${t.dato}</p>${t.clase ? `<p class="don con-${t.clase}"><b>${D.CLASES[t.clase].n}</b>${t.bueno}</p>${t.malo ? `<p class="don malo">${t.malo}</p>` : ''}` : `<span>Lo mejor que has tenido: ${D.RAREZAS[s.catalogo[t.id]].n.toLowerCase()}</span>`}` : '<p>Compra chácharas para ir llenando la tabla y conocer su historia.</p>'}
      <div class="reliq">${colmillo('', s.fragmentos.length)}<div><b>El Colmillo de Oro</b><span>${s.reliquia ? { museo: 'Está en el museo, con el apellido de tu abuelo.', vendida: 'Se lo vendiste a Don Nicanor.', guardada: 'Brilla en tu vitrina.' }[s.reliquia] : `${s.fragmentos.length} de 4 pedazos`}</span></div></div></div></div>`;
    },
    logros() {
      const s = S();
      return `<h2>Logros <small>${Object.keys(s.logros).length} de ${D.LOGROS.length}. Se entregan al cerrar el día</small></h2><div class="logros rollo">${D.LOGROS.map(l => { const reino = D.TIENDAS.some(t => t.reino && t.id === l.id), ve = s.logros[l.id] || (reino ? s.hist.invita[l.id] || s.infinito : s.hist.cap >= (l.cap || 0) || l.cap < 5 && s.infinito); return `<div class="logro ${s.logros[l.id] ? 'on' : ''}"><b>${ve ? l.n : '¿?'}</b><span>${ve ? l.d : 'Todavía es secreto.'}</span></div>`; }).join('')}</div>`;
    },
  };
  const pConfirma = () => {
    const s = S(), r = { guardada: 'El Colmillo de Oro completo', museo: 'El Colmillo de Oro, prestado por el museo', vendida: 'Sin el Colmillo de Oro' }[s.reliquia] || `${s.fragmentos.length} de 4 pedazos del Colmillo`;
    return `<div class="velo"><div class="papel confirma"><h2>¿Bajamos?</h2><p>Con la Muerte se regatea una sola vez. Esto es lo que llevas:</p><ul><li>${r}</li><li>${s.hist.favores.length} ${s.hist.favores.length === 1 ? 'testigo' : 'testigos'} del más allá</li><li>${B.devueltas()} de 7 boletas devueltas</li><li>${c$(M.patrimonio())} de patrimonio</li><li>Reputación: ${M.reputacion().toLowerCase()}</li></ul>${s.dia < D.REGLAS.ultimoDia - 13 ? `<p class="espera">También puedes cerrar unas semanas y volver a abrir el día ${D.REGLAS.ultimoDia - 6}, para lo de los muertos. Se pagan solas las cuentas de esos días.</p>` : ''}<div class="fila">${boton('mejorNo', 'Todavía no', { cls: 'sec' })}${s.dia < D.REGLAS.ultimoDia - 13 ? boton('esperar', 'Cerrar y esperar', { cls: 'sec' }) : ''}${boton('bajar', 'Bajar al Mictlán', { cls: 'pri' })}</div></div></div>`;
  };

  /* ---------- el día ---------- */
  function limitesOferta() {
    const v = S().hoy.visita, n = v.neg, e = M.estimar(v.item);
    return n.modo === 'venta' ? [n.precio, M.redondear(Math.max(n.precio * 2.6, e.max * 1.7))] : [M.redondear(Math.max(1, n.precio * 0.1)), n.precio];
  }
  function ofertaInicial() {
    const v = S().hoy.visita, n = v.neg, [a, b] = limitesOferta(), e = M.estimar(v.item);
    U.oferta = M.limitar(M.redondear(n.modo === 'venta' ? Math.max(e.centro * 1.25, n.precio * 1.3) : Math.min(n.precio * 0.5, S().efectivo)), a, b);
  }
  /* A los del más allá no los tallaron en madera, y cada quien trae su propio aire. */
  const MATERIA = { tlaloc: 'De jade, con agua adentro', quetzalcoatl: 'De jade y plumas de verdad', ehecatl: 'De tecali: la luz le pasa', mictlantecuhtli: 'De puro hueso', mictecacihuatl: 'De concha nácar, con monarcas', xolotl: 'De barro bruñido', tezcatlipoca: 'De obsidiana', huitzilopochtli: 'De mosaico de turquesa', xochiquetzal: 'De ámbar', llorona: 'De vidrio soplado', charronegro: 'De plata vieja', luzbel: 'De barro vidriado', chaneque: 'De corteza de ahuehuete', nahual: 'De madera, como tú… por ahora', gato: 'De gato, con corbata', anselmo: 'De madera y de recuerdos', ajolote: 'De barro vidriado, siempre mojado', ajolota: 'De barro vidriado y mucha lengua', colibri: 'De madera y de plumas', colibria: 'De plumas y de mando' };
  const AIRES = { tlaloc: 'lluvia', llorona: 'lluvia', quetzalcoatl: 'pluma', huitzilopochtli: 'pluma', ehecatl: 'viento', mictecacihuatl: 'monarca', xochiquetzal: 'flor', mictlantecuhtli: 'cempa', anselmo: 'cempa', gato: 'chispa', tezcatlipoca: 'humo', charronegro: 'humo', nahual: 'humo', luzbel: 'chispa', xolotl: 'chispa', chaneque: 'hoja' };
  /** Al que ya se iba lo regresó el agua (ventaja del Tlalocan). */
  const llueve = () => U.modo === 'dia' && !!S()?.hoy?.visita?.neg?.escampo && !U.ido;
  const aire = k => k ? `<div class="aire a-${k}">${Array.from({ length: 20 }, (_, i) => `<i style="left:${(i * 37 + 3) % 100}%;top:${(i * 53) % 90}%;animation-delay:-${(i * 1.37 % 9).toFixed(2)}s;--k:${(.6 + i * 7 % 9 / 10).toFixed(2)}"></i>`).join('')}</div>` : '';
  /** Lo que hay sobre el mostrador: entre más raro, más escándalo. */
  const enMostrador = (it, tuya, va) => { const b = O.brillo(it); return `<div class="mostrador m${b} ${va ? 'va' : U.nuevo ? 'cae' : ''}" style="--r:${tono(it)}">${b >= 4 ? '<i class="rayos"></i>' : ''}${O.pieza(it, '', true)}${tuya ? '<i class="precio-t"></i>' : ''}${b >= 2 ? `<b class="liston">${rareza(it)}</b>` : ''}</div>`; };
  /** Para que se note el trato de un vistazo: viene a vender con su bolsa del mandado, a comprar con sus billetes o a empeñar con su boleta. */
  const TRATO = { compra: ['Compras', 'mandado'], venta: ['Vendes', 'fajo'], empeno: ['Prestas', 'boleta'] };
  const loQueTrae = modo => `<img class="trae ${U.nuevo ? 'cae' : ''}" src="arte/mueble/u-${TRATO[modo][1]}.webp" alt="">`;

  function pDia() {
    const s = S(), h = s.hoy, v = h.visita;
    let quien, cara, variante = 0, izq = '', der = '', abajo = '', obj = '', pac = '', dios = '';
    if (v.tipo === 'encuentro') {
      const p = U.enc; quien = p.quien; cara = p.cara; variante = p.variante; dios = p.dios || (cara === 'anselmo' ? '#ffb84a' : '');
      izq = `<div class="cliente ${dios ? 'mas-alla' : ''}"><h2>${esc(quien)}</h2><p>${p.historia ? 'Parte de tu historia' : dios ? 'Visita del más allá' : 'Visita especial, ponte abusad[o|a]'}</p>${MATERIA[cara] ? `<p class="materia">${MATERIA[cara]}</p>` : ''}${s.hist.favores.includes(v.id) ? '<p class="debe">Te debe un favor</p>' : ''}</div>`;
      abajo = U.res ? `<div class="resultado"><p>${esc(U.res)}</p>${boton('sigue', 'Continuar', { cls: 'pri' })}</div>` : `<div class="opciones n${p.ops.length}">${p.ops.map((o, i) => boton('opcion', esc(o.t), { x: i, off: o.si === false, por: o.si === false ? o.no : '' })).join('')}</div>`;
      if (U.ganado) { der = fichaObjeto(U.ganado); obj = enMostrador(U.ganado); }
    } else {
      const c = M.cliente(v.cliente) || { nombre: 'Cliente', cara: 'turista', variante: 0, rasgos: [], sabidos: [], rel: 0, visitas: 1 }, it = v.item, n = v.neg;
      quien = c.nombre; cara = c.cara; variante = c.variante;
      const ocultos = c.rasgos.filter(r => !c.sabidos.includes(r)).length, gustos = c.visitas > 1 && c.sabidos.length + (ocultos ? 1 : 0) < 2 && GE.P[cara]?.gustos?.map(g => D.CATS[g]?.toLowerCase()).filter(Boolean);
      izq = `<div class="cliente"><h2>${esc(c.nombre)}</h2><p>${c.visitas <= 1 ? 'Primera visita' : `Visita ${c.visitas}`}<span class="rel r${c.rel > 0 ? 'b' : c.rel < 0 ? 'm' : 'n'}">${['Te trae entre ojos', 'Te guarda rencor', 'Te mira feo', '', 'Le caes bien', 'Te estima', ella(cara) ? 'Ya es comadre' : 'Ya es compadre'][c.rel + 3]}</span></p>
        ${n?.prisa && n.estado === 'abierto' ? '<div class="rasgo prisa"><b>Hora pico</b><span>Va de pasada: si tu primera oferta es justa, la acepta.</span></div>' : ''}${gustos?.length ? `<p class="materia">Le gusta: ${M.junta(gustos)}</p>` : ''}
        ${c.sabidos.map(r => `<div class="rasgo"><b>${mania(r, cara)}</b><span><em>${D.RASGOS[r].d}</em> ${D.RASGOS[r].tip}</span></div>`).join('')}${ocultos ? `<div class="rasgo oculto"><b>¿?</b><span>${c.sabidos.length ? 'Esconde algo más.' : `No logras leer a ${ella(cara) ? 'esta clienta' : 'este cliente'}.`} Súbele a tu malicia.</span></div>` : ''}</div>`;
      der = fichaObjeto(it, v.tipo === 'cliente' && n.modo === 'venta', v.tipo === 'cliente' && n.modo === 'compra');
      const va = U.ido && v.tipo === 'cliente' && n.modo !== 'venta';   // si no hubo trato, se lleva lo que trajo
      obj = (U.ido || n?.estado === 'roto' ? '' : loQueTrae(v.tipo === 'rescate' ? 'empeno' : n.modo)) + (va && U.gesto !== 'sale' ? '' : enMostrador(it, v.tipo === 'cliente' && n.modo === 'venta' && n.estado !== 'trato', va));
      if (v.tipo === 'rescate') abajo = U.res ? `<div class="resultado empeno"><p>${U.res}</p>${boton('sigue', 'Siguiente cliente', { cls: 'pri' })}</div>` : `<div class="resultado empeno"><p>Viene a recuperar su empeño. Le prestaste ${$(it.empeno.monto)}.</p>${boton('cobrar', `Cobrar ${$(it.empeno.pago)} y devolverlo`, { cls: 'pri' })}</div>`;
      else {
        const p = M.limitar(n.pac / n.pac0, 0, 1);
        if (n.estado === 'abierto' && p < .35 && U.animo === 'normal') U.animo = 'enojo';
        pac = n.estado === 'abierto' ? `<div class="mecha ${n.ultima ? 'fin' : p < 0.35 ? 'baja' : ''}"><i style="width:${n.ultima ? 0 : p * 100}%"></i><span>${n.ultima ? 'Última oferta' : 'Paciencia'}</span></div>` : '';
        abajo = n.estado === 'abierto' ? pRegateo(v) : `<div class="resultado ${n.estado} ${n.modo}"><p>${U.res || 'Se fue.'}</p>${boton('sigue', h.idx >= h.total ? 'Continuar' : 'Siguiente cliente', { cls: 'pri' })}</div>`;
      }
    }
    P.alista(cara, variante); $e.style.setProperty('--d', dios || '#ffb84a');
    const cine = U.cine && !dios, habla = U.habla && cara !== 'mimo' ? `habla-${GE.P[cara]?.g || 'm'}` : '';
    const plaza = v.tipo === 'encuentro' && U.enc.lugar;
    return `${fondo(dios && !plaza ? 'visita' : cine ? 'atras' : '', plaza ? 'lugar/' + plaza : 'local')}${hud()}
      <i class="tinte t-${dios ? 'dios' : U.animo}"></i>${dios ? `<i class="halo"></i>${aire(AIRES[cara])}` : plaza ? '' : `<div class="tablado">${L.gato(M.tienda().arte)}</div>`}${llueve() && !M.estoy('tlalocan') ? L.aguacero() : ''}
      ${cine ? `<div class="cine c-${U.cine}" ${v.item ? `style="--r:${tono(v.item)}"` : ''}><i></i></div>` : ''}
      <div class="tablado">${U.ido && U.gesto !== 'sale' ? '' : P.svg(cara, variante, U.animo, `figura ${dios ? 'grande' : ''} ${U.entra ? 'entra' : ''} ${U.gesto} ${habla}`)}</div>
      <div class="globo ${U.entra ? 'entra' : ''} ${dios ? 'g-dios' : ''}"><p>${U.saludo ? `<b>${esc(U.saludo)}</b> ` : ''}${esc(U.frase)}</p>${pac}</div>
      <div class="izq">${izq}</div>
      <div class="der">${der}</div>${obj && `<div class="tablado">${obj}</div>`}
      ${U.sello ? `<div class="sello ${U.sello[1]}">${U.sello[0]}</div>` : ''}
      <div class="barra-baja">${abajo}</div>
      ${U.vol ? UB.pVolado() : consejo()}
      ${U.vitrina ? `<div class="velo" data-a="cierraVitrina"><div class="papel vitrina" data-a="nada">${T.almacen(true)}${boton('cierraVitrina', 'Volver al mostrador', { cls: 'pri' })}</div></div>` : ''}`;
  }
  function pRegateo(v) {
    const s = S(), n = v.neg, venta = n.modo === 'venta', [a, b] = limitesOferta(), e = M.estimar(v.item);
    U.oferta = M.limitar(U.oferta, a, b);
    const pos = x => M.limitar((x - a) / Math.max(1, b - a) * 100, 0, 100);
    const ex = M.empleado('experto'), hi = M.empleado('hipnotista');
    const lleno = !venta && M.espacio() <= 0, caro = !venta && U.oferta > s.efectivo;
    const verbo = { compra: 'Ofrecer', venta: 'Pedir', empeno: 'Prestar' }[n.modo];
    const izq = Math.min(pos(e.min), 97), der = Math.max(pos(e.max), izq + 3);
    return `<div class="regateo ${n.modo}">
      <div class="herr">${ex ? boton('experto', `Perito<small>${ex.usos ? `${ex.usos} hoy` : 'Agotado'}</small>`, { cls: 'chico', off: !ex.usos || v.item.afinado }) : ''}${hi ? boton('hipnosis', `Hacer limpia<small>${hi.usos ? `${hi.usos} hoy` : 'Agotado'}</small>`, { cls: 'chico', off: !hi.usos || !n.ronda }) : ''}${UB.botonVolado()}</div>
      <div class="etiqueta"><b class="cartel ${U.nuevo ? 'cae' : ''}">${TRATO[n.modo][0]}</b><div class="su"><span>${{ compra: 'Te pide', venta: 'Te ofrece', empeno: 'Quiere que le prestes' }[n.modo]}</span><b style="--n:${$(n.precio).length}">${$(n.precio)}</b>${n.precio !== n.inicial ? `<em>empezó en ${$(n.inicial)}</em>` : n.otro ? `<em>a otro le ${venta ? 'daba' : 'pedía'} ${$(n.otro)}</em>` : ''}</div>
        <div class="mia"><label for="monto">${{ compra: 'Tu oferta', venta: 'Tu precio', empeno: 'Tu préstamo' }[n.modo]}</label>
          <div class="monto" style="--n:${$(b).length}"><button data-a="menos" title="Bajar 5 %">−</button><input id="monto" inputmode="numeric" value="${$(U.oferta)}" autocomplete="off"><button data-a="mas" title="Subir 5 %">+</button></div>
          <div class="riel"><i class="zona" style="left:${izq}%;width:${der - izq}%" title="Tu estimación"></i>${n.espejo ? `<i class="espejo" style="left:${pos(n.lim)}%" title="Hasta aquí llega"></i>` : ''}<input type="range" id="rango" min="0" max="1000" value="${Math.round(pos(U.oferta) * 10)}" aria-label="Ajustar precio"></div>
          <div class="leyenda">${n.espejo ? `<span class="humea">El espejo humea: ${venta ? 'paga hasta' : 'baja hasta'} ${$(redondito(n.lim, venta))}</span>` : '<i></i>Lo que tú calculas que vale'}</div></div></div>
      <div class="bots">${lleno ? '<p class="lleno">Ya no cabe nada en tu bodega</p>' : boton('ofertar', `<span id="t-of">${verbo} ${$(U.oferta)}</span>`, { cls: 'pri', off: caro })}${boton('aceptar', `Aceptar ${$(n.precio)}`, { off: lleno || (!venta && n.precio > s.efectivo), por: !lleno && !venta && n.precio > s.efectivo ? 'No te alcanza' : '' })}${boton('rechazar', 'No, gracias', { cls: 'sec' })}</div>
    </div>`;
  }
  /** El límite que enseña el espejo, en cifras redondas y sin pasarse. */
  const redondito = (x, abajo) => { const k = Math.pow(10, Math.max(0, String(Math.round(x)).length - 3)); return (abajo ? Math.floor : Math.ceil)(x / k) * k; };
  /** Doña Chelo explica cada cosa la primera vez que pasa. */
  function consejo() {
    const s = S(), v = s.hoy?.visita; if (!v || v.tipo !== 'cliente' || v.neg.estado !== 'abierto') return '';
    const f = s.enc.f, m = v.neg.modo, it = v.item, k = `t_${m}`;
    const [c, t] = !s.stats.semanas && !f[k] ? [k, { compra: 'Te quiere vender algo. La franja dorada es lo que tú calculas que vale. Ofrécele como la mitad de lo que pide y ve subiendo poco a poco. Sin pena, mij[o|a].', venta: 'Ahora vendes tú. Pide arribita de la franja dorada, sin pena, y ve bajando antes de que se le acabe la paciencia.', empeno: `Es un empeño: le prestas poco y, si vuelve, te paga ${Math.round(M.interes() * 100)} % más. Si no vuelve, te quedas con el objeto.` }[m]]
      : m === 'compra' && it.hallazgo && !f.t_hallazgo ? ['t_hallazgo', 'Este no sabe lo que trae. No le digas nada, pero tampoco le mientas. Tú nada más respira despacio y ofrece.']
      : O.clase(it) && !f.t_poder ? ['t_poder', 'Eso trae algo adentro. Si es de suerte, guárdalo; si está maldito, deja mucho pero cobra. Un curandero le quita lo malo.']
      : m !== 'venta' && it.rareza >= 2 && !f.t_raro ? ['t_raro', 'Fíjate en el resplandor, mij[o|a]: verde es poco común, azul es raro, morado épico, naranja legendario y rosa mítico. Entre más raro, más vale.'] : [];
    return t ? chelo(c, t) : '';
  }
  /** Lo que dice Doña Chelo la primera vez. pausa: también en compu se oscurece lo demás. */
  const chelo = (c, t, pausa) => `${CEL.si || pausa ? '<i class="chelo-velo"></i>' : ''}${CEL.si ? P.svg('abuela', 0, 'feliz', 'chelo') : ''}<div class="consejo flota">${CEL.si ? '' : P.cabeza('abuela')}<p><b>Doña Chelo</b> ${t}</p><button data-a="entendido" data-x="${c}">Sí, Doña Chelo</button></div>`;

  /* ---------- cierre ---------- */
  function pCierre() {
    const s = S(), c = s.cierre, f = c.factura, li = (t, v, cls = '') => `<div class="ln ${cls}"><span>${t}</span><b>${v}</b></div>`;
    const falta = f && !f.pagada && s.efectivo < f.total, inv = s.inversiones.reduce((a, i) => a + i.monto, 0), cubre = f && s.efectivo + inv >= f.total;
    const tope = Math.max(0, (f ? 2 : 4) - (falta || U.remate?.length || U.rescate ? 2 : 0) - (f && (c.otros || f.prestamos) ? 1 : 0) - Math.min(2, c.notas.length)), mas = c.logros.slice(tope).map(id => `«${D.LOGROS.find(x => x.id === id).n}»`);
    return `${fondo('noche')}${hud()}<div class="velo claro"><div class="ticket"><h2>Corte de caja</h2><p>${D.REGLAS.diasSemana[M.diaSemana()]}, día ${s.dia}</p>
      ${li('Compras y préstamos', $(-c.compras))}${li('Ventas y cobros', $(c.ventas))}${c.otros ? li('Otros', $(c.otros)) : ''}${li('Ganancia en ventas', $(c.ganancia), c.ganancia >= 0 ? 'bien' : 'mal')}
      ${f ? `<h3>Cuentas de la semana</h3>${li('Renta', $(f.renta))}${li('Sueldos', $(f.sueldos))}${f.prestamos ? li('Préstamos vencidos', $(f.prestamos)) : ''}${li('Total', $(f.total), 'tot')}` : ''}
      ${falta ? `<p class="mal">No te alcanza. ${inv ? `Se cancela tu inversión, que regresa completa${cubre ? '' : ', y lo que falte se saca rematando mercancía a menos de la mitad de su valor'}.` : 'Se rematará tu mercancía a menos de la mitad de su valor hasta cubrir la deuda.'}</p>` : ''}
      ${U.rescate ? `<p>Se canceló tu inversión: regresaron ${$(U.rescate)}.</p>` : ''}
      ${U.remate?.length ? `<p class="mal">Se remató: ${U.remate.map(r => `${esc(r.n)} (${$(r.v)})`).join(', ')}.</p>` : ''}
      ${c.notas.map(n => n.t ? n : { t: n, tipo: 'mal' }).map(n => `<p class="${n.tipo}">${esc(n.t)}</p>`).join('')}
      ${c.logros.slice(0, tope).map(id => { const l = D.LOGROS.find(x => x.id === id); return `<div class="nuevo-logro">${colmillo()}<div><b>${l.n}</b><span>${l.d}</span></div></div>`; }).join('')}${mas.length ? `<p class="bien">${tope && mas.length > 2 ? `Y ${mas.length} logros más.` : `${mas.length === 1 ? 'Otro logro' : 'Logros'}: ${mas.slice(0, 3).join(', ')}${mas.length > 3 ? ` y ${mas.length - 3} más` : ''}.`}</p>` : ''}
      ${li('En caja', $(s.efectivo), 'tot')}
      <div class="abajo">${f && !f.pagada ? boton('pagar', falta ? inv && cubre ? 'Sacar la inversión y pagar' : 'Rematar y pagar' : `Pagar ${$(f.total)}`, { cls: 'pri' }) : `${UB.loteriaHoy() ? boton('irLoteria', 'Ir a la lotería de la plaza', { cls: 'pri' }) : ''}${boton('dormir', 'Cerrar e irse a dormir', { cls: UB.loteriaHoy() ? 'sec' : 'pri' })}`}</div></div></div>`;
  }

  /* ---------- el regateo con la Muerte ---------- */
  const VECINOS = ['vecina', 'taquero', 'marchanta', 'abuelo', 'policia', 'chamaco', 'relojero', 'maestra', 'abuela'];
  function pMictlan() {
    const s = S(), m = s.hist.mic, max = 5 + (s.enc.f.cafeMuerte ? 1 : 0), dos = m.fase === 2;
    const carta = (c, que, em) => `<button class="carta ${c.usado && !c.otra ? 'usada' : ''} ${c.otra ? 'unos' : ''}" data-a="${que}" data-x="${c.k}" ${c.off ? 'disabled' : ''}><b>${esc(c.t)}</b><span>${esc(c.usado && !c.otra ? 'Ya lo dijiste' : c.d)}</span><em>${em}</em></button>`;
    const papel = dos ? `<div class="pagare lista-p"><h2>Pagaré</h2><p>El barrio ya no debe nada.</p><ol>${VECINOS.map(x => `<li><s>${esc(GE.P[x].n)}</s></li>`).join('')}<li class="tinta">${esc(s.nombre)}</li></ol></div>`
      : `<div class="pagare"><h2>Pagaré</h2><p>Vale por un barrio, con calles, puestos y perros.</p>
      <div class="pide"><span>La Muerte pide</span><b>${m.pide}<small>%</small></b>${m.bajo ? `<em>Le bajaste ${m.bajo} %</em>` : m.usados.length ? '<em>No le bajó nada</em>' : '<em>del barrio completo</em>'}</div>
      <div class="cuanto"><i style="width:${m.pide}%"></i><u style="left:30%"></u></div>
      <div class="marcas"><span>0: libre</span><span>30: a medias</span><span>100: todo</span></div>
      <div class="velas" aria-label="Te quedan ${m.pac} argumentos">${Array.from({ length: max }, (_, i) => `<i class="${i < m.pac ? '' : 'ya'}"></i>`).join('')}<span>${m.pac === 1 ? 'Te queda un argumento' : m.pac ? `Te quedan ${m.pac} argumentos` : 'Se apagaron las velas'}</span></div>
    </div>`;
    return `${fondo('', 'mictlan')}<i class="tinte t-${U.animo}"></i><div class="cine c-${U.fin ? 'ultima' : 'muerte'}"><i></i></div>
    <div class="tablado">${P.svg('mictlantecuhtli', 0, U.animo, `figura muerte ${U.entra ? 'entra' : ''} ${U.gesto} ${U.habla ? 'habla-m' : ''}`)}</div>
    ${aire('cempa')}
    <div class="globo g-muerte"><p>${esc(m.dicho)}</p>${m.replica ? `<p class="replica">${esc(m.replica)} <b>Sube ${m.subio} %</b></p>` : ''}</div>
    ${papel}
    <div class="mano">${U.fin ? `<div class="resultado"><p>${esc(s.final?.como || { libre: 'La Muerte se queda viendo el papel. No le queda nada que cobrar.', medias: 'La Muerte deja la pluma en la mesa. Ni tú ni ella.', perdido: 'Se apaga la última vela. La Muerte dobla el pagaré y se lo guarda.' }[U.fin])}</p>${boton('alFinal', 'Ver cómo acaba', { cls: 'pri' })}</div>`
      : dos ? H.salidas().map(c => carta(c, 'salida', c.off || c.p == null ? '' : 'Al aire')).join('') : H.cartas().map(c => carta(c, 'carta', c.off ? '' : `${c.otra ? 'unos ' : ''}−${c.v} %`)).join('')}</div>
    ${U.fin || dos ? '' : `<div class="salidas">${m.usados.length && m.pide <= 30 ? boton('firmar', 'Cerrar el trato a medias', { cls: 'chico' }) : ''}${boton('nombre', 'Empeñar mi nombre', { cls: 'chico sec' })}</div>`}
    ${U.seguro === 'nombre' ? `<div class="velo"><div class="papel confirma"><h2>¿Tu nombre por el barrio?</h2><p>El barrio queda libre completito. Tú trabajas arriba de día y abajo de noche, junto a tu abuelo. Con esto se acaba el regateo.</p><div class="fila">${boton('mejorNo', 'Mejor sigo regateando', { cls: 'sec' })}${boton('nombreSi', 'Firmar con mi nombre', { cls: 'pri' })}</div></div></div>` : ''}`;
  }

  /** «El Tlacuache», un año después: en qué acabó cada quien. */
  function pEpilogo() {
    const l = H.epilogo(), t = H.FINALES[S().final.tipo], r = D.RELLENO; for (let i = 0; l.length < 10; i++) l.push(r[(S().dia + i) % r.length]);   // si pasó poco, completa la plana con notas del barrio
    const [x, ...mas] = l;
    return `${fondo('noche', 'lugar/plaza')}<div class="velo claro epi"><div class="gaceta"><div class="tit-p"><b>El Tlacuache</b><span>Un año después</span></div>
      <div class="gaceta-c"><article class="ocho"><h2>${x[0]}</h2><p>${x[1]}</p>${prensa(t.c, t.g)}</article>${mas.map(([a, c]) => `<article><h3>${a}</h3><p>${c}</p></article>`).join('')}</div>
      <div class="fila">${boton('epilogo', 'Volver al final', { cls: 'sec chico' })}${boton('salir', 'Volver al inicio', { cls: 'sec chico' })}${boton('infinito', 'Seguir sin límite', { cls: 'pri chico' })}</div></div></div>`;
  }
  function pFinal() {
    const s = S(), f = s.final, t = H.FINALES[f.tipo] || H.FINALES.fin, h = s.historial.length > 1 ? s.historial : [0, ...s.historial, 0].slice(0, 2), mx = Math.max(...h, 1), mn = Math.min(...h, 0), malo = f.tipo === 'quiebra', abajo = !!s.hist.resuelto && !malo;
    if (U.epi && abajo) return pEpilogo();
    const pts = h.map((v, i) => `${(i / (h.length - 1) * 560).toFixed(1)},${(120 - (v - mn) / (mx - mn || 1) * 110).toFixed(1)}`).join(' ');
    return `${fondo(malo ? 'gris' : f.tipo === 'fin' ? 'noche' : 'teatro', ['medias', 'nombre', 'perdido'].includes(f.tipo) ? 'mictlan' : f.tipo === 'mesa' ? 'lugar/aquella' : f.tipo === 'libre' ? 'tienda/0' : 'local')}<div class="cine c-final"><i></i></div>
      <div class="tablado">${P.svg(t.c, 0, t.g, `figura ${t.c === 'mictlantecuhtli' ? 'muerte' : ''} ${malo ? '' : 'feliz'}`)}</div>
      <div class="papel final">${colmillo('grande', malo ? s.fragmentos.length : 4)}<h1>${t.t}</h1><p>${t.x}</p>
      <svg viewBox="0 0 560 130" class="graf" role="img" aria-label="Tu patrimonio a lo largo de la partida"><polyline points="${pts}" fill="none" stroke="#e8177f" stroke-width="6" stroke-linejoin="round"/></svg>
      <div class="datos"><div><b>${s.dia}</b>días</div><div><b>${c$(M.patrimonio())}</b>patrimonio</div><div><b>${s.stats.ventas}</b>ventas</div><div><b>${B.devueltas()}</b>boletas</div><div><b>${s.hist.favores.length}</b>favores</div></div>
      <div class="fila">${boton('salir', 'Volver al inicio', { cls: 'sec' })}${malo ? '' : boton('infinito', 'Seguir sin límite', { cls: abajo ? 'sec' : 'pri' })}${abajo ? boton('epilogo', 'Un año después', { cls: 'pri' }) : ''}</div></div>`;
  }
  const sino = (k, t) => boton(k, `${t}<small>${A.aj[k] ? 'Sí suena' : 'Apagado'}</small>`, { cls: A.aj[k] ? '' : 'sec' });
  const pMenu = () => `<div class="velo" data-a="menu"><div class="papel menu" data-a="nada"><h2>Pausa</h2>
    <div class="cuatro">${sino('voces', 'Voces')}${sino('musica', 'Música')}${sino('calle', 'La calle')}${sino('efectos', 'Efectos')}</div>
    <label class="vol">Volumen <input type="range" id="volumen" min="0" max="100" value="${Math.round(A.aj.volumen * 100)}"></label>${CEL.iphone ? '<p class="mudo">Si no se oye nada, quítale el silencio al celular.</p>' : ''}${CEL.si && !document.documentElement.requestFullscreen ? '' : boton('pantalla', 'Pantalla completa')}${boton('salir', 'Guardar y salir al inicio', { cls: 'sec' })}${boton('menu', 'Seguir jugando', { cls: 'pri' })}</div></div>`;

  /* ---------- pintar ---------- */
  /** Con la partida abierta y sin prisa, trae de a uno los dibujos que se van a ofrecer: la primera vez que se abre una sección sale completa, no a pedazos. */
  const MUEBLE = `r-libreta k-etiqueta k-etiqueta-on r-tendedero mecate pinza k-papel-amarillo k-papel-rosa k-papel-verde r-bodega k-casilla k-gris r-vitrina k-gabinete k-gabinete-oro ${CEL.si ? 'r-manas-cel' : 'r-manas'} c-oro c-hueso m-carisma m-competencia m-percepcion m-suerte r-banda k-marco t-rosa t-turq t-oro r-telon r-subasta r-banco r-calle k-tabla r-enfrente ../tienda/enfrente r-loteria k-clara u-mandado u-fajo u-boleta k-panel r-lata k-pizarra r-corcho r-pared k-roja r-casa`.split(' '), traidos = []; let adelantado = false;
  function adelanta() {
    if (adelantado) return; adelantado = true;
    const sigue = () => { const n = MUEBLE.shift(); if (!n) return; const i = new Image(); i.onload = i.onerror = () => setTimeout(sigue, 40); i.src = `arte/mueble/${n}.webp`; traidos.push(i); }; setTimeout(sigue, 700);
  }
  const PANTALLAS = { titulo: pTitulo, lamina: pLamina, estreno: pEstreno, manana: pManana, dia: pDia, cierre: pCierre, mictlan: pMictlan, final: pFinal, loteria: () => UB.pLoteria() };
  /** Lo que se recorre con la rueda o con el dedo. Al repintar se queda donde iba, salvo que ahora enseñe otra cosa (otra pieza, otro local). */
  const ruedan = () => [...$c.querySelectorAll(CEL.ruedan || '#hoja, #hoja .rollo, .ven-c, .lista-l')].map((e, i) => [e, i + (e.matches('.detalle, .ficha, .ver-l, .dato, .der') ? e.querySelector('h2, b')?.textContent : '')]);
  /** La ficha usa el lugar que haya: el retrato va lo más grande que quepa y, si no alcanza, se va apretando (data-t, de 0 a 4) hasta que se lea todo sin rodar. En el celular hasta se quita el retrato. */
  function fichas() {
    for (const f of $c.querySelectorAll(':is(.detalle, .sub-izq) > .ficha')) { const r = f.closest('.sub-izq') || f; for (let i = 0; i < 5; i++) { f.dataset.t = i; if (r.scrollHeight <= r.clientHeight + 1) break; } }
    const v = !CEL.si && q('.chamba .rollo'); for (let i = 0; v && i < 4; i++) { v.dataset.t = i; if (v.scrollHeight <= v.clientHeight + 1) break; }   // los cuatro volantes de «Buscan chamba», también con letra más ancha que la del juego
  }
  /** En el celular el periódico va en dos planas y se acomoda para que quepa sin rodar: a la izquierda el titular, los avisos que alcancen y dónde te pones; a la derecha los demás avisos y la foto. Si no alcanza, la foto se quita y todo se reparte parejo. Con poco que contar, el titular crece. */
  function planas() {
    const [a, b] = $c.querySelectorAll('.plana'), caja = q('.per-caja'); if (!caja?.clientHeight) return;
    const hay = caja.clientHeight - a.offsetTop - parseFloat(getComputedStyle(q('.periodico')).paddingBottom), aire = 11, sep = 6, alto = L => Math.max(0, L.reduce((n, e) => n + (e.matches('.foto') ? 150 : e.offsetHeight) + aire, -aire));
    const av = a.querySelector('.avisos'), ca = b.querySelector('.canales'), A = [...a.children].filter(e => e !== av), B = [...b.children], li = av ? [...av.children] : [], h = li.map(e => e.offsetHeight + sep), suma = (d, f) => (d < f ? h.slice(d, f).reduce((x, y) => x + y, aire - sep) : 0);
    const con = (foto, izq) => { const x = alto(izq ? [...A, ca] : A), y = alto(B.filter(e => !(izq && e === ca) && (foto || !e.matches('.foto, .nota')))), T = h.map((_, k) => k + 1).concat(0).map(n => ({ n, foto, izq, t: Math.max(x + suma(0, n), y + suma(n, h.length)) }));
      return foto ? T.filter(z => z.t <= hay + 14).sort((p, r) => (p.t > hay) - (r.t > hay) || r.n - p.n)[0] : T.sort((p, r) => p.t - r.t)[0]; };   // si por poquito no cabe la foto, se aprieta tantito en vez de quitarla
    const va = ca && con(1, 1) || con(1, 0) || [con(0, 0), ca && con(0, 1)].filter(Boolean).sort((p, r) => p.t - r.t)[0];
    if (!va.foto) b.querySelectorAll('.foto, .nota').forEach(e => e.remove()); if (va.izq) a.insertBefore(ca, a.querySelector('.meta-p, .consejo'));
    if (va.n < li.length) { const resto = av.cloneNode(); resto.append(...li.slice(va.n)); b.prepend(resto); if (!va.n) av.remove(); }
    a.classList.add('grande'); if (alto([...a.children]) > hay - 12) a.classList.remove('grande'); const p = q('.periodico'), sobra = () => caja.scrollHeight - caja.clientHeight > 1; p.classList.toggle(va.foto ? 'apenas' : 'junto', va.t > hay);
    if (sobra()) { p.classList.add('ras'); if (sobra()) p.classList.remove('ras'); }   // por unos cuantos pixeles no vale la pena rodar: se aprieta otro poquito
  }
  /** «Un año después», en el celular: dos columnas de a de veras. Las de css, con foto y rodando, el iPhone a veces las pinta cortadas. */
  function gaceta() {
    const c = q('.gaceta-c'), L = c ? [...c.children] : []; if (L.length < 3) return; const h = L.map(e => e.offsetHeight), t = h.reduce((a, b) => a + b, 0); let s = 0, k = 0; while (k < L.length - 1 && s + h[k] / 2 < t / 2) s += h[k++];
    const [a, b] = [0, 1].map(() => document.createElement('div')); a.append(...L.slice(0, k)); b.append(...L.slice(k)); c.replaceChildren(a, b);
  }
  function pintar() {
    pintadas++; const ys = new Map(ruedan().map(([e, k]) => [k, e.scrollTop])), mx = q('.mano')?.scrollLeft, antes = visto, foco = document.activeElement, tecla = foco?.dataset?.a && $c.contains(foco) && foco.matches(':focus-visible') ? [foco.dataset.a, foco.dataset.x] : null;
    $e.className = U.modo; $e.dataset.t = S() ? M.tienda().arte : 0;
    $c.innerHTML = M.como(PANTALLAS[U.modo]() + (U.menu ? pMenu() : '')).replace(/(\d) %/g, '$1\u00a0%');   // que «8 %» no se parta en dos renglones
    if (U.mismaTab) ruedan().forEach(([e, k]) => { if (ys.get(k)) e.scrollTop = ys.get(k); }); if (mx && q('.mano')) q('.mano').scrollLeft = mx;
    { const l = q('.lista-l'), o = l?.querySelector('.on'); if (o && (o.offsetTop < l.scrollTop || o.offsetTop + o.offsetHeight > l.scrollTop + l.clientHeight)) l.scrollTop = o.offsetTop - (l.clientHeight - o.offsetHeight) / 2; }   // que se vea el local del que se está hablando
    $c.querySelectorAll('.junto .enc').forEach(e => e.classList.toggle('apretado', e.scrollHeight > e.clientHeight + 1));   // con letra más ancha que la del juego un pedido largo no cabía
    const gl = q('.globo'), ab = s => { const e = q(s); if (e && gl && !CEL.si) e.style.top = Math.max(s === '.sello' ? 300 : 292, gl.offsetTop + gl.offsetHeight + 12) + 'px'; }; ab('.sello'); ab('#capa > .consejo.flota');   // ni el sello ni el consejo tapan lo que están diciendo (en el celular los acomoda celular.js)
    if (CEL.si) planas(); fichas(); if (CEL.si) gaceta(); if (S()) adelanta();
    const fo = q('.periodico .foto'), pe = q('.periodico'), av = q('.periodico .avisos'); if (fo && !CEL.si && fo.clientHeight < 112) fo.remove();   // con muchas noticias la foto quedaba aplastada: mejor no sale
    if (pe && !CEL.si) ['.nota', 'h2 + p'].forEach((x, i) => { if (pe.scrollHeight > pe.clientHeight + 1 || !i && av && av.scrollHeight > av.clientHeight + 1) q('.periodico ' + x)?.remove(); });   // y si ni así cabe, se van la nota chica y la bajada: el botón de abrir siempre se ve
    for (let v = [...$c.querySelectorAll('.velo:not(.claro)')].at(-1); v && v !== $c; v = v.parentElement) for (const h of v.parentElement.children) if (h !== v) h.inert = true;   // lo que queda atrás de una ventana no se alcanza, ni con el teclado
    if (tecla) {   // con teclado, el foco se queda en el mismo botón; si ya no está, pasa al principal
      const z = [...$c.querySelectorAll('.velo')].at(-1) || $c, l = [...z.querySelectorAll('[data-a]:not([disabled])')].filter(b => b.tagName === 'BUTTON');
      (l.find(b => b.dataset.a === tecla[0] && b.dataset.x === tecla[1]) || l.find(b => b.dataset.a === tecla[0]) || l.find(b => b.matches('.pri')) || l[0])?.focus({ preventScroll: true, focusVisible: true });
    }
    CEL.asoma?.($e); U.mismaTab = true; U.entra = false; U.nuevo = false; U.habla = false; U.gesto = '';
    const reino = U.modo === 'lamina' && clave.match(/tienda\/(tlalocan|sol)/)?.[1];   // en la escena de un reino ya se oye el reino; en la Línea 13, nada más el tambor
    A.ambiente(clave === 'mictlan' || clave === 'lugar/anden' ? 'mictlan' : U.modo, reino || (S() ? M.tienda().f : 'barrio'), llueve());
    if (S() && q('#caja') && antes !== S().efectivo && antes) contar(antes, S().efectivo);
    pinto = Infinity; requestAnimationFrame(() => requestAnimationFrame(() => { pinto = performance.now(); }));   // cuándo se vio de veras la pantalla nueva
  }
  function contar(a, b) {
    const n = q('#caja'); if (!n) return; const t0 = performance.now();
    n.classList.add(b > a ? 'sube' : 'baja');
    const paso = t => { if (!n.isConnected) return; const k = Math.min(1, (t - t0) / 550); n.textContent = $(a + (b - a) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(paso); else n.classList.remove('sube', 'baja'); };
    requestAnimationFrame(paso); setTimeout(() => { if (n.isConnected) n.textContent = $(b); }, 700);
  }
  function avisar(t, cls = '') {
    document.querySelectorAll('.toast').forEach(x => x.remove());
    const d = document.createElement('div'); d.className = `toast ${cls}`; d.textContent = M.como(t); $e.appendChild(d); setTimeout(() => d.remove(), 3200);
  }
  const suelta = (cls, html, ms) => { if (quieto) return; const d = document.createElement('div'); d.className = cls; d.innerHTML = M.como(html); $e.appendChild(d); setTimeout(() => d.remove(), ms); };
  const confeti = (n = 34) => suelta('confeti', Array.from({ length: n }, (_, i) => `<i style="left:${(n > 40 ? 2.9 : 24) + Math.random() * (n > 40 ? 93.7 : 52.3)}%;--c:${['#e8177f', '#ffc531', '#14b8a8', '#ff8a1f', '#2f9e4a', '#fff'][i % 6]};--g:${Math.random() * 720 - 360}deg;--x:${Math.random() * 160 - 80}px;animation-delay:${Math.random() * (n > 40 ? 1.1 : .35)}s"></i>`).join(''), 3200);
  /** La boleta devuelta se dobla sola y se va, hecha paloma. */
  const vuela = () => suelta('vuelo', '<span><img src="arte/adornos/paloma-1.webp" alt=""></span>', 3500);
  /** Doña Chelo vigila las malas decisiones. */
  const muerte = (clip, que, tarda, texto) => A.decir(clip, { tarda }) || A.persona('mictlantecuhtli', que, tarda, texto || '');
  const chanclazo = () => { suelta('chanclazo', P.chancla(), 1300); setTimeout(() => A.fx('chancla'), quieto ? 0 : 520); setTimeout(() => A.decir('chelo-mal', { luego: true }), 850); };

  /* ---------- flujo ---------- */
  function mostrarVisita() {
    const v = S().hoy.visita; A.callar(); A.fx('puerta');
    Object.assign(U, { res: null, sello: null, entra: true, nuevo: true, enc: null, animo: 'normal', ido: false, ganado: null, cine: '', saludo: '', dichas: [], habla: true, vol: null });
    if (v.tipo === 'encuentro') {
      U.enc = H.preparar(v.id, v.datos); U.frase = U.enc.texto; const c = U.enc.cara, an = /^anselmo(\d)$/.exec(v.id);
      if (U.enc.dios || an) A.fx('trueno', 150);
      const clip = U.enc.voz ? U.enc.voz : an ? `z-anselmo-${an[1]}` : U.enc.dios && (v.id === c || v.id === 'visitaMuerte') && !S().hist.vis?.[v.id] ? `z-${c}` : '';
      if (!clip || !A.decir(clip, { tarda: 1000 })) A.persona(c, 'h', 700, U.frase);
    } else if (v.tipo === 'rescate') {
      const de = M.cliente(v.cliente)?.cara; U.frase = H.frase('rescate', { p: $(v.item.empeno.pago), de }); A.persona(de, 'h', 500, U.frase);
    } else {
      const c = M.cliente(v.cliente), n = v.neg, de = c.cara, it = v.item, primera = c.visitas <= 1, rec = !primera && c.recuerdo;
      if (v.descubrio) { U.frase = H.frase('reconoce', { de }); U.animo = 'enojo'; U.res = `Reconoció una pieza pirata en tu vitrina: ${esc(M.nombreObjeto(it))}. Tu reputación baja.`; A.persona(de, 'no', 500); }
      else {
        const suyo = rec === 'bien' && Math.random() < .45 ? H.saludo(de, true, n.modo) : '';   // a los conocidos también se les oye su saludo de siempre
        U.saludo = (suyo || (rec ? H.frase(c.recuerdo, { de, modo: n.modo }) : H.saludo(de, primera, n.modo))).trim();
        const k = n.modo === 'empeno' ? 'saludoEmpeno' : n.modo === 'compra' ? (it.hallazgo ? 'hallazgo' : 'saludoCompra') : M.leGusta(c, it) && Math.random() < .7 ? 'gusto' : 'saludoVenta';
        U.frase = H.frase(k, { p: $(n.precio), o: minus(M.nombreObjeto(it)), t: it.tipo, de }); ofertaInicial();
        const z = M.tienda().gente, qhace = GE.MOTIVOS[z]?.[de], ya = S().hist.alla ??= []; if (M.enReino() && qhace && !ya.includes(z + de)) { ya.push(z + de); U.frase = `${qhace} ${de === 'mimo' ? '' : H.frase('pide', { p: $(n.precio), de })}`; }
        const b = n.modo === 'venta' ? 0 : O.brillo(it); if (b >= 2) A.fx('raro' + b, 550); if (b >= 4) U.cine = 'raro';
        A.persona(de, U.saludo && (suyo || !rec) ? 's' : 'h', b >= 2 ? 1100 : 450, U.saludo || U.frase);
        if (S().dia === 1 && S().hoy.idx === 1) A.decir('chelo-ojo', { luego: true, tarda: 350 });
      }
    }
    pintar();
  }
  function avanzar() {
    const v = M.siguiente(); guardar();
    if (v) return mostrarVisita();
    A.callar(); const c = M.cerrarDia(); U.modo = 'cierre'; U.remate = null; U.rescate = 0; guardar(); A.fx(c.logros.length ? 'logro' : 'clic'); pintar();
  }
  function resolver(r, antes = '') {
    const v = S().hoy.visita, n = v.neg, p = r.precio != null ? $(r.precio) : '', de = M.cliente(v.cliente)?.cara, yo = GE.P[de] || {};
    const venta = n.modo === 'venta', animo = g => { U.gesto = g; U.animo = g === 'sale' ? 'enojo' : g; U.ido = g === 'sale'; };
    const dice = k => { U.frase = H.frase(k, { p, de, modo: n.modo }); U.saludo = ''; U.habla = true; };
    // regateando: primero algo suyo, con su voz (en negritas va justo lo que se oye), y luego su precio
    const alega = (cuando, k, seca, tarda = 200) => {
      const d = H.dicho(de, cuando, U.dichas); dice(d?.t && seca && !(cuando === 'no' && d.c.startsWith('g-')) ? seca : k); U.saludo = d?.t || '';
      d ? A.dice(de, d, tarda) : A.persona(de, /no|ultima/.test(cuando) ? 'no' : 'h', tarda, U.frase);
    };
    if (r.res === 'sinfondos') return avisar(`Solo tienes ${$(S().efectivo)} en caja.`, 'mal');
    if (r.res === 'sinespacio') return avisar('Ya no cabe nada en tu bodega.', 'mal');
    U.cine = '';
    if (r.res === 'acepta') {
      dice('trato'); animo('feliz'); const it = esc(minus(M.nombreObjeto(r.item))), d = U.frase === yo.t ? null : H.dicho(de, 'si', U.dichas); if (d) { U.saludo = d.t; A.dice(de, d, 260); } else A.persona(de, U.frase === yo.t ? 't' : 'si', 260);
      if (r.modo === 'venta') { U.sello = r.ganancia >= 0 ? ['¡Vendido!', 'bien'] : ['¡Ni modo!', 'mal']; U.res = `Vendiste ${it} en ${$(r.precio)}. ${r.ganancia >= 0 ? `Ganaste ${$(r.ganancia)}.` : `Perdiste ${$(-r.ganancia)}.`}`; A.fx('caja'); r.ganancia >= 0 ? confeti() : chanclazo(); }
      else if (r.modo === 'empeno') { U.sello = ['¡Empeñado!', 'bien']; U.res = `Le prestaste ${$(r.precio)}. Si vuelve a más tardar el día ${r.item.empeno.vence}, te paga ${$(r.item.empeno.pago)}.`; A.fx('compra'); }
      else {
        U.sello = [r.hallazgo ? '¡Hallazgo!' : r.ganga ? '¡Gangota!' : '¡Ya rugiste!', 'bien']; A.fx('compra'); if (r.hallazgo || r.ganga) confeti(r.hallazgo ? 70 : 34);
        if (r.hallazgo) A.fx('raro' + Math.max(3, O.brillo(r.item)), 300); if (r.hallazgo || r.ganga && Math.random() < .5) A.decir('chelo-bien', { luego: true, tarda: 300 });
        U.res = `Compraste ${it} en ${$(r.precio)}.${r.prisa ? ' Iba de pasada: ni regateó.' : r.hallazgo ? ` No sabía lo que traía: tú le calculas ${c$(M.estimar(r.item).centro)}.` : antes ? '' : r.margen > r.precio * 0.18 ? ' ' + una('Todavía se le podía apretar más.', 'Al limón le quedó jugo.', 'Se podía bajar otro poco.', 'Iba a aceptar menos, y se le notó.') : r.margen < r.precio * 0.05 ? ' ' + una('Lo exprimiste como limón: ya no daba más.', 'Ni un peso menos: llegaste al fondo.', 'Más abajo ya no había nada.') : ''}`;
      }
    } else if (r.res === 'contra') {
      animo(r.insulto || r.atras ? 'enojo' : 'piensa'); A.fx(r.insulto || r.atras ? 'enojo' : 'oferta');
      if (r.insulto) alega('no', venta ? 'insultoVenta' : 'insultoCompra', r.quieto ? 'pideFirme' : 'pideNo'); else if (r.atras) alega('no', 'atras', 'pideFirme');
      else if (r.cerca) alega('cerca', 'cerca', r.quieto ? 'pideFirme' : 'pideCerca'); else if (r.quieto) alega('lejos', r.repite ? 'repite' : 'firme', 'pideFirme'); else alega('lejos', venta ? 'contraVenta' : 'contraCompra', 'pide');
    }
    else if (r.res === 'ultima') { animo('enojo'); U.cine = 'ultima'; A.fx('enojo'); alega('ultima', 'ultima', '', 250); }
    else if (r.res === 'escampa') { dice('escampa'); animo('piensa'); U.cine = ''; U.entra = true; A.fx('trueno'); A.fx('puerta', 900); A.persona(de, 'h', 1000, U.frase); }
    else if (r.res === 'seva') { dice('seva'); animo('sale'); U.res = r.molesto ? una('Se fue echando chispas. Se va a acordar de ti.', M.aqui('Se fue renegando hasta {la esquina}. Se va a acordar de ti.')) : una('No se armó. Ni modo.', 'No llegaron a nada. Así pasa.', 'Se enfrió el trato. Otro día será.'); A.fx('adios'); const d = U.frase !== yo.e && r.molesto && H.dicho(de, 'ultima', U.dichas); if (d) { U.saludo = d.t; A.dice(de, d, 150); } else A.persona(de, U.frase === yo.e ? 'e' : r.molesto ? 'no' : 'h', 150, U.frase); }
    else { dice('rechazo'); animo('sale'); U.res = una('Dejaste pasar el trato. Ya caerá otro.', 'Sin trato. La puerta sigue abierta.', 'Esta vez no. Ya vendrán más.'); A.fx('adios'); A.persona(de, 'h', 200, U.frase); }
    if (antes) U.res = antes + U.res;
    const [a, b] = n.estado === 'abierto' ? limitesOferta() : [0, 0]; if (b) U.oferta = M.limitar(U.oferta, a, b);
    guardar(); pintar();
  }
  /** El reloj de la subasta. Cuando empiezan a contar va más despacio, para que alcances a decidir. */
  function tic(ms) {
    clearTimeout(reloj); const u = S()?.subasta;
    if (!U.enSubasta || U.modo !== 'manana' || U.tab !== 'subasta' || !u || u.estado !== 'abierta' || consejoSub()) return;
    reloj = setTimeout(() => {
      if (S()?.subasta !== u || !U.enSubasta) return; if (U.menu || document.hidden) return tic(); if (CEL.toca()) return tic(90);   // con el dedo o el clic a medias no se repinta: si el botón cambia a la mitad, el toque se pierde
      const r = M.latido(); U.dijo = r.salto ? '¡Pegó un brinco!' : '';
      if (r.ev === 'puja') A.fx('puja'); if (r.ev === 'silencio') { A.fx('clic'); A.decir(r.n === 1 ? 'subasta-una' : 'subasta-dos'); }
      if (r.ev === 'vendido' || r.ev === 'nadie') {
        A.fx('martillo'); A.decir('subasta-va', { tarda: 200 }); topo = performance.now();
        if (u.tipo !== 'venta') { U.enSubasta = false; U.perdidos = r.perdidos; if (u.lider === 'tu') confeti(); } else if (r.ganancia > 0) A.fx('caja', 500);
        guardar();
      }
      pintar(); tic();
    }, ms || (u.silencio ? 1750 : 1100));
  }
  /** Que un toque de más no se lleve la siguiente decisión: justo después de un cambio, el botón ya es otro. */
  let topo = 0;
  const deprisa = () => { const t = performance.now(), si = t - topo < 330; if (!si) topo = t; return si; };
  function entrar() {
    const s = S(); Object.assign(U, { menu: false, vitrina: false, enSubasta: false, dijo: '', lote: [], seguro: '', fin: '', est: null, loc: null, cine: '', animo: 'normal', dicho: null, poner: null, vol: null, epi: false, mes: 0, remate: null, rescate: 0, despide: null, lotAuto: false });
    if (s.final) U.modo = 'final';
    else if (s.fase === 'mictlan') { if (!s.hist.mic) H.bajar(); if (s.hist.cola.length && cuento()) return; U.modo = 'mictlan'; U.entra = true; }
    else if (s.fase === 'manana') { U.tab = 'almacen'; U.per = true; U.modo = 'manana'; if (s.hist.cola.length && cuento()) return; }
    else if (s.fase === 'cierre') U.modo = 'cierre';
    else { U.modo = 'dia'; const v = s.hoy.visita; if (!v || v.resuelto || (v.tipo === 'cliente' && v.neg.estado !== 'abierto') || (v.tipo === 'rescate' && !M.buscar(v.item.id))) return avanzar(); return mostrarVisita(); }
    pintar();
  }
  /** Se vence el plazo o tú decides ir: abajo te espera la Muerte. */
  function aMictlan() {
    if (!S().hist.mic) H.bajar(); U.seguro = ''; guardar(); if (S().hist.cola.length && cuento()) return; Object.assign(U, { modo: 'mictlan', entra: true, animo: 'normal', gesto: '', fin: '', seguro: '', habla: true });
    guardar(); A.fx('trueno'); muerte(S().hist.mic.antes ? '' : 'muerte-1', 'h', 1100, S().hist.mic.dicho); pintar();   // «Puntual» solo si llegaste el mero día
  }
  const ver = (ok, fx, mal) => { if (ok) { A.fx(fx); guardar(); pintar(); } else if (mal) avisar(mal, 'mal'); };

  const ajustes = () => { try { localStorage.setItem('colmillo-ajustes', JSON.stringify(A.aj)); } catch { /* sin guardado: valen nada más por hoy */ } };
  const cambia = k => { A.ajustar(k, !A.aj[k]); ajustes(); pintar(); };
  const una = (...a) => a[Math.floor(Math.random() * a.length)];   // una frase al azar
  const GATO = ['El Licenciado te ignora con mucha profesionalidad.', 'El Licenciado ronronea. Eso cuesta croquetas.', 'El Licenciado te mira como si le debieras la renta.', 'El Licenciado tiró una pluma. No se arrepiente.', 'El Licenciado sigue siendo el dueño. Tú nada más trabajas aquí.', 'Miau. Traducción: ¿y mi sobre?', 'El Licenciado mira un punto fijo donde no hay nadie. O eso esperas.', 'El Licenciado se acomoda la ropa. Hoy viene elegante.'];
  const UB = globalThis.PANTALLAS_BARRIO({ U, S, $, c$, esc, minus, boton, colmillo, tono, rareza, trazoModa, hud, fondo, avisar, confeti, guardar, pintar, resolver, cuento, quieto });
  /** Cómo se llama lo que se acaba de estrenar y dónde está. */
  const ESTRENO = { boletas: 'Las siete boletas ya están en tu Diario.', volado: 'Ya puedes echar volados en pleno regateo.', loteria: 'Los jueves, al cerrar, hay lotería en la plaza.', encargos: 'Se abrió una hoja nueva: Encargos.', decorar: 'Ya puedes decorar: está en la hoja Local.', enfrente: 'Se abrió una hoja nueva: Enfrente.', vitrina: 'Se abrió una hoja nueva: Vitrina.' };
  const ACC = {
    ...UB.ACC,
    nada() {}, crear(x) { U.ranura = +x; U.crear = true; pintar(); q('.crear input').select(); }, cancelar() { U.crear = false; pintar(); },
    borrar(x) { if (U.borrar === +x) { try { localStorage.removeItem(llave(x)); } catch { /* sin guardado */ } U.borrar = null; } else U.borrar = +x; pintar(); },
    cargar(x) {
      U.ranura = +x; const s = leer(x); if (!s) return; visto = 0;
      try { M.cargar(s); entrar(); } catch (e) { console.error(e); M.cargar(null); U.modo = 'titulo'; U.menu = false; pintar(); avisar('Esa partida está dañada y no se pudo abrir.', 'mal'); }
    },
    menu() { U.menu = !U.menu; pintar(); if (!U.menu) { tic(); UB.ticLot(); } }, salir() { if (S()) guardar(); clearTimeout(reloj); A.callar(); M.cargar(null); visto = 0; Object.assign(U, { modo: 'titulo', menu: false, vitrina: false, crear: false, borrar: null, enSubasta: false, seguro: '', cine: '', vol: null, lotAuto: false, lam: null, est: null, epi: false, despide: null }); pintar(); },
    voces() { cambia('voces'); }, efectos() { cambia('efectos'); }, musica() { cambia('musica'); }, calle() { cambia('calle'); },
    gato() { const t = una(...GATO); A.fx('miau'); avisar(t); },
    pantalla() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => avisar('Tu navegador no lo permitió. Prueba con F11.', 'mal')); },
    tab(x) { if (U.enSubasta && x !== 'subasta') return avisar('Termina primero la subasta.', 'mal'); U.tab = x; U.per = false; U.mismaTab = false; U.dicho = null; U.poner = null; U.despide = null; if (x === 'subasta' && S().subasta) S().subasta.vista = true; A.fx('clic'); pintar(); tic(); }, sel(x) { U.sel = +x; A.fx('clic'); pintar(); }, dato(x) { U.dato = x; A.fx('clic'); pintar(); },
    periodico() { if (U.enSubasta) return avisar('Termina primero la subasta.', 'mal'); U.per = true; A.fx('hoja'); pintar(); },
    capitulo() { U.sub.diario = 'cap'; ACC.tab('diario'); }, loc(x) { U.loc = +x; A.fx('clic'); pintar(); }, pagina(x) { U.pag = x; A.fx('hoja'); pintar(); },
    abrir(x) {
      if (U.enSubasta) return avisar('Termina primero la subasta.', 'mal'); if (x !== 'si' && olvido()) { U.seguro = 'subasta'; A.fx('hoja'); return pintar(); }
      U.seguro = ''; M.abrir(); U.modo = 'dia'; U.lote = []; avanzar();
    }, irSubasta() { U.seguro = ''; ACC.tab('subasta'); },
    hab(x) { ver(M.subirHab(x), 'mejora'); }, contratar(x) { ver(M.contratar(+x), 'compra'); }, despedir(x) { if (U.despide !== +x) { U.despide = +x; A.fx('clic'); return pintar(); } U.despide = null; ver(M.despedir(+x), 'adios', 'Tiene un trabajo pendiente.'); }, viaje(x) { ver(M.mandarViaje(+x), 'puerta'); },
    trabajo(x) { const [q1, id] = x.split(','); const r = M.trabajo(q1, +id); ver(r.ok, 'mejora', 'Ahora no se puede.'); },
    limpiar(x) { const ok = M.limpiar(+x); ver(ok, 'hipnosis', 'Ahora no se puede.'); if (ok) avisar('Huevo, ruda y tres palmadas. Ya no muerde.'); },
    replica(x) { ver(M.hacerReplica(+x), 'compra'); }, reportar(x) { ver(M.reportarFalso(+x), 'mejora'); }, entregar(x) { ver(M.entregarRobado(+x), 'mejora'); },
    prestamo(x) { ver(M.pedirPrestamo(+x), 'caja'); }, pagarP(x) { ver(M.liquidarPrestamo(+x), 'compra'); }, monto(x) { U.monto = +x; pintar(); }, invertir(x) { ver(M.invertir(U.monto, x), 'compra'); }, cancelarI(x) { ver(M.cancelarInversion(+x), 'clic'); },
    lujo(x) { ver(M.comprarLujo(x), 'logro'); }, canal(x) { const h = S().hist; h.canal = h.canal === x ? '' : x; A.fx('clic'); guardar(); pintar(); },
    mudar(x) {
      const de = S().tienda; if (!M.mudar(+x)) return; guardar(); U.loc = null;
      if (+x < de) { A.fx('adios'); return pintar(); }
      U.est = { de, a: +x }; U.modo = 'estreno'; A.fx('cortina'); A.fx('logro', 1900); pintar(); setTimeout(() => U.modo === 'estreno' && confeti(80), 1700);
    },
    estrenado() { U.est = null; U.modo = 'manana'; U.per = true; if (cuento()) return; pintar(); },
    hoja() { if (!U.lam) return; const l = H.LAMINAS[U.lam.id]; if (++U.lam.n < l.hojas.length) { A.callar(); A.fx('hoja'); A.decir(l.hojas[U.lam.n][3], { tarda: 350 }); return pintar(); } ACC.saltar(true); },
    saltar(una) { const c = S().hist.cola; A.callar(); if (una === true) c.shift(); else c.length = 0; guardar(); if (cuento()) return; U.lam = null; if (S().fase === 'mictlan') return aMictlan(); U.modo = 'manana'; U.mismaTab = false; pintar(); },
    lote(x) { x = +x; if (U.lote.length > 2 && !U.lote.includes(x)) return avisar('Solo puedes llevar 3 piezas. Quita una para cambiarla.', 'mal'); U.lote = U.lote.includes(x) ? U.lote.filter(i => i !== x) : [...U.lote, x]; pintar(); }, venderLote() { if (M.ponerEnVenta(U.lote)) { U.lote = []; ACC.empezarSubasta(); } },
    empezarSubasta() { U.enSubasta = true; U.perdidos = null; U.dijo = ''; A.fx('martillo'); A.decir('subasta-quien', { tarda: 200 }); guardar(); pintar(); tic(); },
    pujar(x) {
      const u = S().subasta, van = () => [u.rivales.filter(r => r.fuera === 'susto').length, u.rivales.reduce((a, r) => a + (r.pique || 0), 0)], antes = van(); if (deprisa() || !M.pujar(+x)) return;
      const [n, pico] = van().map((x, i) => x - antes[i]); U.dijo = n ? n > 1 ? '¡Se espantaron!' : '¡Se espantó uno!' : pico ? pico > 1 ? '¡Se picaron!' : '¡Uno se picó!' : ''; A.fx('oferta'); if (n) A.fx('adios', 250); else if (pico) A.fx('enojo', 250); guardar(); pintar(); tic();
    },
    vendida() { if (deprisa()) return; const r = M.vender(); if (!r) return; U.dijo = ''; A.fx('martillo'); A.decir('subasta-va', { tarda: 200 }); if (r.ganancia > 0) A.fx('caja', 500); guardar(); pintar(); tic(); },
    pideMas() {
      if (deprisa()) return; const r = M.pedirMas(); if (!r) return; A.decir('subasta-quien');
      U.dijo = { puja: '', no: 'Nadie llega. ¿Se la dejas?', cae: '¡Se hartó y se fue!', vacia: 'Se hartó y ya no quedó nadie.' }[r.ev]; A.fx({ puja: 'puja', no: 'clic', cae: 'enojo', vacia: 'adios' }[r.ev]); guardar(); pintar(); tic();
    },
    retira() { if (deprisa() || !M.retirar()) return; U.dijo = ''; A.fx('adios'); guardar(); pintar(); tic(); },
    siguePieza() { if (deprisa()) return; U.dijo = ''; if (M.sigueOtra()) { A.fx('martillo'); A.decir('subasta-quien', { tarda: 200 }); } else { U.enSubasta = false; const g = S().subasta.out?.reduce((a, r) => a + (r.ganancia || 0), 0); A.fx(g > 0 ? 'logro' : 'clic'); if (g > 0) confeti(); } guardar(); pintar(); tic(); },
    vitrina() { U.vitrina = true; pintar(); }, cierraVitrina() { U.vitrina = false; pintar(); },
    ofertar() { const v = S().hoy.visita; if (v?.neg?.estado === 'abierto') { S().enc.f[`t_${v.neg.modo}`] = true; resolver(M.ofertar(U.oferta)); } }, aceptar() { S().enc.f[`t_${S().hoy.visita.neg.modo}`] = true; resolver(M.aceptar()); }, rechazar() { resolver(M.rechazar()); },
    menos() { mover(U.oferta * 0.95, true); }, mas() { mover(U.oferta * 1.05, true); },
    experto() { const it = M.consultarExperto(); if (it) { U.saludo = ''; U.frase = 'Revísele, revísele. Es de las buenas, no de las del tianguis.'; A.fx('mejora'); guardar(); pintar(); } },
    hipnosis() { if (M.hipnotizar()) { U.saludo = ''; U.frase = H.frase('hipnosis', { p: $(S().hoy.visita.neg.precio), de: M.cliente(S().hoy.visita.cliente)?.cara }); U.gesto = U.animo = 'hipno'; U.cine = ''; ofertaInicial(); A.fx('hipnosis'); guardar(); pintar(); } },
    cobrar() { const v = S().hoy.visita, p = v.item.empeno.pago, de = M.cliente(v.cliente)?.cara; M.cobrarEmpeno(); v.resuelto = true; U.res = `Cobraste ${$(p)}: ${$(p - v.item.empeno.monto)} de ganancia.`; U.sello = ['¡Cobrado!', 'bien']; U.gesto = U.animo = 'feliz'; A.fx('caja'); A.persona(de, 'si', 250); guardar(); pintar(); },
    /** Resuelve una visita especial y presume lo que haya dejado: un favor, un pedazo del Colmillo o un objeto. */
    opcion(x) {
      const s = S(), v = s.hoy.visita, o = U.enc?.ops[+x]; if (v.resuelto || !o || o.si === false) return;
      const tenia = new Set(s.inv.map(i => i.id)), fav = s.hist.favores.length, fr = s.fragmentos.length, caja = s.efectivo, bols = B.devueltas(), pis = s.bar.pis.length, abre = Object.keys(s.bar.abre);
      A.callar(); U.res = o.a(); H.despedir(v.id); v.resuelto = true; U.ganado = s.inv.find(i => !tenia.has(i.id)) || null; U.nuevo = true;
      if (s.fragmentos.length > fr) { U.sello = ['¡Otro pedazo!', 'bien']; A.fx('raro5'); confeti(70); }
      else if (B.devueltas() > bols) { U.sello = ['¡Devuelta!', 'bien']; A.fx('favor'); confeti(70); U.gesto = U.animo = 'feliz'; vuela(); }
      else if (s.hist.favores.length > fav) { U.sello = ['¡Te debe una!', 'bien']; A.fx('favor'); confeti(); U.gesto = U.animo = 'feliz'; }
      else if (U.ganado?.magia) { U.sello = ['¡Es tuyo!', 'bien']; A.fx('raro6'); confeti(); U.gesto = U.animo = 'feliz'; }
      else if (U.ganado) A.fx('raro' + Math.max(2, O.brillo(U.ganado))); else A.fx(s.efectivo > caja ? 'caja' : 'oferta');
      guardar(); pintar(); const e = Object.keys(s.bar.abre).find(k => !abre.includes(k));
      if (e) avisar(ESTRENO[e]); else if (s.bar.pis.length > pis) avisar('Apuntaste otra versión de aquella noche en tu Diario.');
    },
    sigue() { avanzar(); }, entendido(x) { S().enc.f[x] = true; topo = performance.now(); pintar(); tic(); },
    pagar() { const r = M.pagarSemana(); U.remate = r.rematados; U.rescate = r.rescatado; guardar(); if (!r.ok) { U.modo = 'final'; A.fx('mal'); } else A.fx('caja'); pintar(); },
    dormir() {
      const f = M.terminarDia(); if (f?.tipo === 'mictlan') return aMictlan(); guardar();
      if (f) { U.modo = 'final'; A.fx(f.tipo === 'quiebra' ? 'mal' : 'victoria'); return pintar(); }
      Object.assign(U, { modo: 'manana', per: true, mismaTab: false, enSubasta: false, dijo: '', loc: null, dicho: null, poner: null, mes: 0 }); if (U.tab === 'subasta') U.tab = 'almacen';
      if (S().hist.cola.length && cuento()) return; pintar();
    },
    preguntaBajar() { U.seguro = 'bajar'; A.fx('trueno'); pintar(); }, mejorNo() { U.seguro = ''; pintar(); }, bajar() { aMictlan(); },
    esperar() { U.seguro = ''; M.descansar(D.REGLAS.ultimoDia - 6); guardar(); if (S().final) { U.modo = 'final'; A.fx('mal'); return pintar(); } A.fx('cortina'); U.per = true; U.mismaTab = false; pintar(); avisar(`Pasaron las semanas. Ya es el día ${S().dia}.`); },
    carta(k) {
      const r = H.argumentar(k); if (!r) return; U.fin = r.fin || ''; U.habla = true;
      if (r.renglon) { U.animo = U.gesto = 'piensa'; A.fx('trueno'); muerte('muerte-mm', 'h', 500, S().hist.mic.dicho); guardar(); return pintar(); }
      U.animo = r.fin === 'libre' ? 'enojo' : r.fin === 'perdido' ? 'feliz' : !r.ok ? 'normal' : k === 'risa' ? 'feliz' : r.baja >= 40 ? 'enojo' : 'piensa'; U.gesto = U.animo === 'normal' ? 'piensa' : U.animo;
      A.fx(r.fin ? 'trueno' : !r.ok ? 'enojo' : r.baja >= 40 ? 'favor' : 'oferta');
      muerte(r.fin ? 'muerte-' + r.fin : k === 'risa' && r.ok ? 'muerte-ja' : r.ok ? 'muerte-mm' : 'muerte-no', r.ok ? 'si' : 'no', 350, S().hist.mic.dicho);
      if (r.fin === 'libre') confeti(90); guardar(); pintar();
    },
    /** El último renglón, el tuyo: de aquí ya sale el final. */
    salida(k) {
      const t = H.salir(k); if (!t) return; U.fin = t; U.habla = true; U.animo = U.gesto = { mesa: 'piensa', libre: 'enojo', medias: 'piensa', nombre: 'feliz' }[t];
      A.fx(t === 'nombre' ? 'trueno' : 'favor'); muerte({ libre: 'muerte-libre', medias: 'muerte-medias', mesa: 'muerte-mm' }[t] || 'muerte-ja', t === 'nombre' ? 'si' : 'no', 350, S().final.como); if (t === 'libre' || t === 'mesa') confeti(90); guardar(); pintar();
    },
    epilogo() { U.epi = !U.epi; A.fx('hoja'); pintar(); },
    firmar() { U.fin = H.cerrarTrato(); U.animo = 'piensa'; A.fx('trueno'); muerte('muerte-' + U.fin, 'h', 300, S().hist.mic.dicho); guardar(); pintar(); },
    nombre() { U.seguro = 'nombre'; pintar(); }, nombreSi() { H.empenarNombre(); U.seguro = ''; U.modo = 'final'; guardar(); A.callar(); A.fx('trueno'); pintar(); },
    alFinal() { const t = S().final.tipo; U.modo = 'final'; U.fin = ''; A.fx(t === 'perdido' ? 'mal' : 'victoria'); pintar(); if (t !== 'perdido') confeti(90); },
    infinito() { M.seguirInfinito(); guardar(); Object.assign(U, { modo: 'manana', tab: 'almacen', per: true, epi: false }); pintar(); },
  };
  /** Mueve la oferta sin repintar toda la pantalla. Con los botones − y + (paso) siempre cambia algo, aunque al redondear cayera en la misma cifra. */
  function mover(x, paso) {
    const [a, b] = limitesOferta(), r = M.redondear(x);
    U.oferta = M.limitar(paso && r === U.oferta ? r + Math.sign(x - r || 1) : r, a, b);
    alDia();
  }
  /** Pone al día lo que depende de tu oferta. No toca el control que estás usando, para no pelearse con tu mano. */
  function alDia() {
    const [a, b] = limitesOferta(), n = S().hoy.visita.neg, usa = document.activeElement, m = q('#monto'), g = q('#rango'), t = q('#t-of'), w = q('[data-a=volado]');
    if (m && usa !== m) m.value = $(U.oferta);
    if (g && usa !== g) g.value = (U.oferta - a) / Math.max(1, b - a) * 1000;
    if (t) { t.textContent = `${{ compra: 'Ofrecer', venta: 'Pedir', empeno: 'Prestar' }[n.modo]} ${$(U.oferta)}`; t.parentNode.disabled = n.modo !== 'venta' && U.oferta > S().efectivo; }
    if (w) w.outerHTML = UB.botonVolado();
  }

  /* Un doble clic no toma dos decisiones: si el primero ya cambió la pantalla, el segundo cae en un botón que todavía no lees. Lo que nada más se hojea sí se puede de corrido; borrar y despedir piden más calma. */
  let ult = null, toque = null; const LIBRE = /^(pagina|mes|tab|sub|sel|dato|loc|ran|nada|lotOtra|pujar|vendida|pideMas|retira|siguePieza)$/, CALMA = /^(borrar|despedir)$/;   // la subasta tiene su propio cuidado: deprisa()
  addEventListener('click', ev => {
    toque = null; if (!ev.isTrusted || !ev.detail) return; const c = { t: ev.timeStamp, x: ev.clientX, y: ev.clientY, n: pintadas };
    if (ult && ult.n !== c.n && Math.hypot(c.x - ult.x, c.y - ult.y) < 24) toque = { va: c.t - ult.t, visto: c.t - pinto }; if (!deMas('')) ult = c;
  }, true);
  /** ¿Es el segundo de un doble clic? También si la pantalla tardó en salir y apenas la estás viendo. */
  const deMas = a => !!toque && !LIBRE.test(a) && (toque.va < (CALMA.test(a) ? 700 : 330) || toque.va < 900 && toque.visto < 150);
  $e.addEventListener('click', ev => {
    const b = ev.target.closest('[data-a]'), a = b?.dataset.a; if (U.borrar && a !== 'borrar') { U.borrar = null; if (!b) return pintar(); }   // el «¿Seguro?» se quita si haces otra cosa
    if (!b || b.disabled || !$e.contains(b)) return;
    ev.stopPropagation(); if (!deMas(a)) ACC[a]?.(b.dataset.x);
  });
  document.addEventListener('dragstart', ev => ev.preventDefault());   // si el ratón se movía tantito al dar clic en una pestaña, el navegador se ponía a arrastrar el dibujo y el clic se perdía
  document.addEventListener('contextmenu', ev => { if (!ev.target.closest('input')) ev.preventDefault(); });   // ni el botón derecho ni dejar el dedo puesto sacan el menú de «guardar imagen»
  $e.addEventListener('submit', ev => { ev.preventDefault(); const f = new FormData(ev.target); M.nueva({ nombre: (f.get('nombre') || '').trim() || 'Colmillo', dif: f.get('dif'), g: f.get('g') }); U.crear = false; visto = 0; guardar(); entrar(); });
  $e.addEventListener('input', ev => {
    if (ev.target.id === 'volumen') { A.ajustar('volumen', ev.target.value / 100); ajustes(); }
    if (ev.target.id === 'rango') { const [a, b] = limitesOferta(); mover(a + (b - a) * ev.target.value / 1000); }
    if (ev.target.id === 'monto') { const n = +ev.target.value.replace(/[^\d]/g, ''); if (n) { const [a, b] = limitesOferta(); U.oferta = M.limitar(n, a, b); alDia(); } }
  });
  $e.addEventListener('focusout', ev => { if (ev.target.id === 'monto' && ev.target.isConnected) ev.target.value = $(U.oferta); });   // si escribiste de más o de menos, queda lo que de veras vas a ofrecer
  addEventListener('keydown', ev => {
    if (ev.repeat && /^(Enter| |Escape)$/.test(ev.key) && !ev.target.matches?.('input:not([type=range]), [data-a=menos], [data-a=mas]')) return ev.preventDefault();   // tampoco dejar apretada la tecla
    if (ev.key === 'Escape') { if (U.vitrina) ACC.cierraVitrina(); else if (U.vol?.paso === 'pide') ACC.volNo(); else if (U.crear) ACC.cancelar(); else if (U.seguro) ACC.mejorNo(); else if (U.modo !== 'titulo' && U.modo !== 'final') ACC.menu(); }
    if (ev.key === 'Enter' && !U.menu && !U.vitrina && !U.vol && document.activeElement?.tagName !== 'BUTTON') {
      if (U.modo === 'dia') { ev.preventDefault(); (q('.regateo') ? q('[data-a=ofertar]') : q('.barra-baja .pri'))?.click(); }
      if (U.modo === 'loteria') { ev.preventDefault(); q('[data-a=lotOtra]')?.click(); }
      if (U.modo === 'lamina' || U.modo === 'estreno') { ev.preventDefault(); q('.btn.pri')?.click(); }
    }
  });
  globalThis.JUEGO = { U, ACC, UB, pintar, entrar, mostrarVisita, cuento, estadoUI: () => U };
  /* Orilla de picos, como cartulina de mercado cortada con tijera. */
  const orilla = (n, m, k) => { const t = []; for (let i = 0; i <= n * 2; i++) t.push(`${(i / n * 50).toFixed(2)}% ${i % 2 ? k : 0}px`); for (let i = 1; i <= m * 2; i++) t.push(`${i % 2 ? `calc(100% - ${k}px)` : '100%'} ${(i / m * 50).toFixed(2)}%`); for (let i = n * 2 - 1; i >= 0; i--) t.push(`${(i / n * 50).toFixed(2)}% ${i % 2 ? `calc(100% - ${k}px)` : '100%'}`); for (let i = m * 2 - 1; i > 0; i--) t.push(`${i % 2 ? k : 0}px ${(i / m * 50).toFixed(2)}%`); return `polygon(${t.join(',')})`; };
  document.documentElement.style.setProperty('--picos', orilla(34, 6, 9)); document.documentElement.style.setProperty('--estallido', orilla(11, 4, 13));
  medir(); pintar();
})();
