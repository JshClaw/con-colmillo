/* Con Colmillo: las pantallas de lo que pasa alrededor del mostrador. Boletas, aquella noche, calendario, encargos, vitrina,
   adornos, Casa Garra, volados y lotería. Las reglas viven en barrio.js; aquí nada más se ven. */
globalThis.PANTALLAS_BARRIO = u => {
  const M = globalThis.MOTOR, D = globalThis.DATOS, GE = globalThis.GENTE, H = globalThis.HISTORIA, B = globalThis.BARRIO, A = globalThis.SONIDO;
  const P = globalThis.PERSONAJES, O = globalThis.OBJETOS, L = globalThis.TIENDA;
  const { U, S, $, c$, esc, minus, boton, colmillo, tono, rareza, trazoModa, hud, fondo, avisar, confeti, guardar, pintar, resolver, quieto } = u;
  const mayus = t => t[0].toUpperCase() + t.slice(1), n1 = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const nom = c => GE.P[c].n, pieza = (tipo, r = 3) => O.svg(tipo, '', r >= 4 ? 5 : 3);

  /* ---------- pestañas: cada una aparece cuando la historia la estrena, y su rombo rojo avisa que hay algo nuevo ---------- */
  U.sub = { diario: 'cap', local: 'mudar', catalogo: 'cartas' };
  const cabe = it => B.faltaTipo(it.tipo) && !it.empeno && !it.trabajo && !it.replica && !(it.falso && it.falsoSabido);
  /** Para qué te sirve una pieza: un encargo que la pide o un hueco de la vitrina. */
  const sirve = (it, corto) => {
    if (it.empeno) return []; const e = B.activos().find(x => B.cumple(x, it)), v = cabe(it) && !(it.falso && it.falsoSabido);
    return [e && (corto ? 'Encargo' : `Te lo encargó ${nom(e.cara).split(',')[0]}`), v && (corto ? 'Vitrina' : 'Falta en tu vitrina')].filter(Boolean);
  };
  const loteriaHoy = () => B.hayLoteria() || S().bar.lot.ult === S().dia && !!S().bar.lot.j && !S().bar.lot.j.fin;
  const HUELLA = {
    'diario.cap': () => S().hist.pag.length, 'diario.boletas': () => B.hay('boletas') ? B.BOLETAS.map(b => B.boleta(b.id)).join('') : '', 'diario.noche': () => B.hay('boletas') ? S().bar.pis.length : '',
    encargos: () => B.activos().filter(e => B.sirven(e).length).map(e => e.id).join(), vitrina: () => S().inv.filter(cabe).map(i => i.id).join(),
    subasta: () => S().subasta && !S().subasta.hecha && (S().subasta.tipo !== 'venta' || S().subasta.cola || M.libres().length) ? 'd' + S().dia : '', enfrente: () => S().bar.riv.ap.length ? M.semana() + '-' + (M.diaSemana() >= 3) : '',
    'local.decorar': () => B.hay('decorar') ? 'n' + Object.values(B.ESTILOS).filter(e => S().tienda >= e.nivel).length : '', 'local.mudar': () => { const i = M.proximo(); return i > 0 && (D.TIENDAS[i].reino || M.puedeMudar(i) === 'ok') ? 't' + S().tienda + '-' + i : ''; },
  };
  const punto = k => { const h = HUELLA[k]?.(); return !!h && S().bar.vistas[k] !== h; };
  const puntoTab = k => Object.keys(HUELLA).some(x => (x === k || x.startsWith(k + '.')) && punto(x));
  const visto = k => { if (HUELLA[k]) S().bar.vistas[k] = HUELLA[k](); };
  const tabs = () => [['diario', 'Diario'], B.hay('encargos') && ['encargos', 'Encargos'], ['almacen', 'Bodega'], B.hay('vitrina') && ['vitrina', 'Vitrina'], ['habilidades', 'Mañas'], ['personal', 'Banda'], ['subasta', 'Subasta'],
    ['banco', 'Banco'], ['local', 'Local'], B.hay('enfrente') && !M.enReino() && ['enfrente', 'Enfrente'], ['catalogo', 'Lotería']].filter(Boolean).map(([k, t]) => [k, t, U.tab !== k && puntoTab(k)]);
  /** Una pestaña con partes adentro. l: [clave, nombre, cómo se dibuja] */
  function partida(tab, l) {
    l = l.filter(Boolean); const x = l.find(y => y[0] === U.sub[tab]) || l[0]; U.sub[tab] = x[0]; visto(`${tab}.${x[0]}`);
    return `<div class="subnav">${l.map(([k, t]) => `<button class="${k === x[0] ? 'on' : ''}" data-a="sub" data-x="${tab},${k}">${t}${k !== x[0] && punto(`${tab}.${k}`) ? '<i></i>' : ''}</button>`).join('')}</div>${x[2]()}`;
  }
  /** En qué rincón del mueble estás: cada sección tiene el suyo, y algunas partes también. */
  const RINCON = { 'diario.cap': 'libreta', 'diario.boletas': 'lata', 'diario.noche': 'corcho', 'diario.fechas': 'pared', encargos: 'tendedero', almacen: 'bodega', vitrina: 'vitrina', habilidades: 'manas', personal: 'banda', banco: 'banco', 'local.mudar': 'calle', 'local.decorar': 'calle', 'local.casa': 'casa', enfrente: 'enfrente', 'catalogo.cartas': 'loteria', 'catalogo.logros': 'loteria' };
  const rincon = () => { const u = S().subasta; return U.tab === 'subasta' ? !u || u.tipo === 'venta' && !u.cola && (u.hecha || !M.libres().length) ? 'telon' : 'subasta' : RINCON[U.tab] || RINCON[`${U.tab}.${U.sub[U.tab]}`]; };
  /** Lo que alguien contestó en esta pestaña; se queda hasta que cambias de hoja. */
  const dicho = () => U.dicho ? `<p class="dicho ${U.dicho[1] || ''}">${esc(U.dicho[0])}</p>` : '';

  /* ---------- las siete boletas ---------- */
  const HORA = ['', 'A la una', 'A las dos', 'A las tres', 'A las cuatro', 'A las cinco', 'A las seis', 'A las siete'];
  const PASO = {
    suerte: ['Su suerte la trae puesta alguien más. ¿A quién le sale todo?', 'Ya la recuperaste. Va a pasar por ella.'],
    boda: ['Ya hay novios. Faltan los encargos de Dulce, y dónde festejar.', 'Todo listo. Falta decir dónde.'],
    firma: ['No se acuerda de su nombre, pero la tabla vieja sí.', 'Ya la traes.'],
    baile: ['Cada fiesta del año le devuelve un paso.', 'Falta la canción.'],
    voz: ['La trae alguien con plumas y muy buen vocabulario.', 'Ya la traes.'],
    amistad: ['Ya tienes las dos mitades. La prenda solo la puede escribir quien no se atrevió.', 'Ya la traes.'],
    recuerdos: ['Cada sala de la vitrina le devuelve uno. El tuyo lo guardó para el final.', 'Ya casi.'],
  };
  function boletas() {
    const n = B.devueltas();
    return `<p class="intro">En la lata de galletas había siete. Tu abuelo escribió abajo: <em>«Devolver a sus dueños. Perdón por la tardanza.»</em></p><div class="bols">${B.BOLETAS.map((b, i) => {
      const e = B.boleta(b.id), ya = e !== 0, q = b.y && ya ? `${P.cabeza(b.de)}${P.cabeza(b.y)}` : ya ? P.cabeza(b.de, 0, e === 3 ? 'feliz' : 'normal') : '<span class="cabeza nadie">?</span>';
      return `<article class="bol e${e === -1 ? 'x' : e}" style="--g:${[-1.2, .8, -.5, 1.1, .9, -1, .6][i]}deg"><small>${HORA[b.h]}</small><h3>${b.prenda && (b.id !== 'amistad' || e) ? b.prenda : e === 3 ? 'Un amigo' : '(en blanco)'}</h3><div class="bol-q">${q}</div>
        <b>${ya ? `${nom(b.de)}${b.y ? ` y ${nom(b.y).split(' ').slice(0, 2).join(' ')}` : ''}` : '¿De quién será?'}</b>${e === 3 || e === 2 && PASO[b.id][1] === 'Ya la traes.' ? '' : `<p>${e === -1 ? 'Se te pasó la fecha. Ya no se puede devolver.' : e ? PASO[b.id][e - 1] : `Pista: ${minus(b.idea)}.`}</p>`}${e === 3 ? '<i class="sellito">Devuelta</i>' : e === 2 ? '<i class="sellito oro">La traes tú</i>' : e === -1 ? '<i class="sellito mal">Perdida</i>' : ''}</article>`;
    }).join('')}<aside class="bol-r"><b>${n}</b><span>${n === 1 ? 'devuelta' : 'devueltas'} de 7</span><p>${n >= 7 ? 'Ya no le debes nada a nadie. Bueno, a la Muerte.' : n >= 5 ? 'Con esto, la Muerte ya te cree.' : 'Cada boleta que vuelve con su dueño pesa cuando te toque regatear abajo.'}</p></aside></div>`;
  }

  /* ---------- aquella noche: cada quien cuenta la suya ---------- */
  /** El hilo rojo va de clavo en clavo, en el orden en que te lo fueron contando. */
  const hilo = ids => {
    const p = S().bar.pis.map(id => ids.indexOf(id)).filter(i => i >= 0).map(i => [Math.floor(i / 5), (1.17 + (i % 5 + .5) * 19.53).toFixed(1), (5.6 + Math.floor(i / 5) * 31.7).toFixed(1)]);
    const tramo = junto => p.slice(1).map((q, i) => [p[i], q]).filter(([x, y]) => (x[0] === y[0]) === junto).map(([x, y]) => `<path d="M${x[1]} ${x[2]}L${y[1]} ${y[2]}"/>`).join('');
    return p.length > 1 ? [false, true].map(junto => `<svg class="${junto ? 'enfr' : ''}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${tramo(junto)}</svg>`).join('') : '';
  };
  function noche() {
    const s = S(), l = Object.entries(B.PISTAS), n = s.bar.pis.length, ya = s.enc.f.verdad, tes = s.bar.tes, arriba = ya && U.vieron;
    const botones = ya ? ` ${boton('repasar', 'Volver a verlo', { cls: 'chico' })} ${boton('vieron', arriba ? 'Los del barrio' : `Los del más allá${tes.length ? ` (${tes.length})` : ''}`, { cls: 'chico' })}` : '';
    if (arriba) return `<p class="intro">Se asomaron todos. Te lo cuentan los que te deben un favor.${botones}</p>
    <div class="corcho vieron">${Object.entries(H.TESTIGOS).map(([id, t], i) => { const si = tes.includes(id), debe = s.hist.favores.includes(id); return `<div class="papelito p${i % 4} ${si ? '' : 'nada'}" style="--g:${[-2, 1.4, -.8, 2, -1.5][i % 5]}deg">${si || debe ? `<b>${nom(id)}</b><p>${si ? t.b : 'Te debe un favor. Falta que te lo cuente.'}</p>` : '<b>¿?</b>'}</div>`; }).join('')}</div>`;
    return `<p class="intro">${ya ? 'Ya sabes lo que pasó. Hay cosas que se entienden mejor la segunda vez.' : `Nadie se acuerda igual. Llevas ${n1(n, 'versión', 'versiones')}, y unas tumban a otras.`}${botones}</p>
    <div class="corcho">${hilo(l.map(x => x[0]))}${l.map(([id, [quien, t]], i) => {
      const sabe = B.sabe(id), falsa = B.MENTIRA[id] && B.sabe(B.MENTIRA[id]);
      return `<div class="papelito p${i % 4} ${sabe ? '' : 'nada'} ${falsa ? 'falsa' : ''}" style="--g:${[-2, 1.4, -.8, 2, -1.5][i % 5]}deg">${sabe ? `<b>${quien}</b><p>${t}</p>${falsa ? '<i>No fue así</i>' : ''}` : '<b>¿?</b>'}</div>`;
    }).join('')}</div>`;
  }

  /* ---------- calendario ---------- */
  function fechas() {
    const s = S(), hoy = s.dia, base = B.fecha(hoy), tope = s.infinito ? 9999 : D.REGLAS.ultimoDia;
    let ini = hoy - base.d + 1; for (let i = 0; i < (U.mes || 0); i++) { ini += 27; while (B.fecha(ini).d !== 1) ini++; }
    const mes = B.fecha(ini).mes, celdas = [], hueco = ((ini - 1) % 7 + 7) % 7; let d = ini; while (B.fecha(d).mes === mes) { celdas.push(d); d++; }
    const marca = x => { const f = x >= 1 && x <= tope && B.hoyEs(x), sem = ((x - 1) % 7 + 7) % 7; return `<div class="cel ${x === hoy ? 'hoy' : ''} ${x < hoy ? 'ya' : ''} ${f ? 'fiesta' : ''}" ${f ? `title="${esc(f.n)}"` : ''}><b>${B.fecha(x).d}</b>${f ? `<span>${f.n.replace(/^(Día del?( la)?|La noche del|Todos los|Regreso a) /, '')}</span>` : ''}${x >= 1 && x <= tope ? `<em>${B.quincena(x) ? '<i class="quin" title="Quincena">$</i>' : ''}${sem === 3 && B.hay('loteria') ? '<i class="fri" title="Lotería en la plaza"></i>' : ''}</em>` : ''}</div>`; };
    const sig = B.vienen(5);
    return `<div class="fechas"><div class="almanaque"><header><button data-a="mes" data-x="-1" ${U.mes ? '' : 'disabled'} title="Mes anterior"><i></i></button><h2>${mayus(mes)}</h2><button data-a="mes" data-x="1" ${ini + 32 > tope ? 'disabled' : ''} title="Mes siguiente"><i></i></button></header>
        <div class="cal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<u>${x}</u>`).join('')}${'<div></div>'.repeat(hueco)}${celdas.map(marca).join('')}</div>
        <p class="clave"><i class="quin">$</i> Quincena: más gente y paga 8 % más.${B.hay('loteria') ? ' <i class="fri"></i> Lotería, los jueves.' : ''}</p></div>
      <div class="vienen"><h2>Lo que viene</h2>${sig.length ? sig.map(f => `<div class="viene ${f.falta === 0 ? 'hoy' : ''}"><time><b>${f.f.d}</b>${f.f.mes.slice(0, 3)}</time><p><b>${f.n}</b>${f.d}${f.cat ? ` <span class="sube">${D.CATS[f.cat]} +${Math.round((f.por - 1) * 100)} %${f.falta > 3 ? ` desde tres días antes` : ''}.</span>` : ''}</p><em>${f.falta === 0 ? '¡Hoy!' : f.falta === 1 ? 'Mañana' : `En ${f.falta} días`}</em></div>`).join('') : '<p>Ya no hay más fechas en el almanaque de la carnicería.</p>'}
        <dl class="ritmo">${[B.hay('enfrente') && !M.enReino() && ['Lunes', B.socios() ? 'Renata cambia su aparador' : 'Renata estrena jugada'], B.hay('loteria') && ['Jueves', 'lotería en la plaza, al cerrar'], ['Sábado', 'subasta'], ['Domingo', 'se pagan las cuentas']].filter(Boolean).map(([a, c]) => `<dt>${a}</dt><dd>${c}</dd>`).join('')}</dl></div></div>`;
  }

  /* ---------- encargos ---------- */
  function encargos() {
    visto('encargos'); const l = [...B.activos()].sort((a, b) => (a.vence || 9999) - (b.vence || 9999)), e = S().bar.enc, ap = M.enReino() ? [] : S().bar.riv.ap;
    const carta = x => {
      const dias = x.vence ? x.vence - S().dia : null, it = B.sirven(x).sort((a, b) => B.pagoDe(x, b) - B.pagoDe(x, a)).slice(0, l.length > 3 ? 1 : 2), k = x.ant ? .85 : 1, alla = !it.length && ap.some(i => x.tipo ? i.tipo === x.tipo : D.TIPO[i.tipo].cat === x.cat && i.rareza >= (x.rar || 0));
      return `<article class="enc ${x.esp ? 'boda' : ''} ${dias !== null && dias <= 1 ? 'urge' : ''}"><header>${P.cabeza(x.cara, M.cliente(M.persona(x.cara).id)?.variante || 0, it.length ? 'feliz' : 'normal')}<div><b>${nom(x.cara)}</b><span>${dias === null ? 'Con tantita prisa' : dias <= 0 ? 'Se vence hoy' : dias === 1 ? 'Le queda un día' : `Le quedan ${dias} días`}</span></div></header>
        <h3>${mayus(B.describe(x))}</h3><p>${x.mot}.</p>
        <p class="paga">Paga ${Math.round(x.k * 100 * k)} % del valor, hasta ${$(x.tope * k)}.${x.ant ? ' Ya te dejó anticipo.' : ''}</p>
        ${it.length ? it.map(i => `<button class="da" data-a="entregarE" data-x="${x.id},${i.id}">${O.pieza(i)}<span>${esc(M.nombreObjeto(i))}${i.autentico || i.valorSabido ? '' : `<small>${CEL.si ? 'Sin confirmar' : 'Autenticidad sin confirmar'}</small>`}</span><b>${$(B.pagoDe(x, i))}</b></button>`).join('') : `<p class="nohay">${alla ? 'No lo tienes. Pero enfrente, en el aparador de Renata, hay.' : 'Todavía no tienes nada así.'}</p>`}</article>`;
    };
    return `<h2>Encargos <small>${n1(e.ok, 'entregado', 'entregados')}${e.mal ? `, ${n1(e.mal, 'quedó mal', 'quedaron mal')}` : ''}</small></h2>${dicho()}
      ${l.length ? `<div class="encs ${l.length > 3 ? 'junto' : ''}">${l.map(carta).join('')}</div>` : '<p>Nadie te ha encargado nada. La gente que ya te conoce pasa a pedirte cosas: paga mejor que el mostrador, pero hay que cumplirle a tiempo.</p>'}`;
  }

  /* ---------- la vitrina del abuelo ---------- */
  function vitrina() {
    visto('vitrina'); const s = S(), n = B.llenas(), sel = U.poner && M.buscar(U.poner), libre = t => s.inv.filter(i => i.tipo === t && cabe(i)).sort((a, b) => M.valorAparente(a) - M.valorAparente(b))[0];
    return `<h2>La vitrina de tu abuelo <small>${n} de ${B.SALAS.length} salas llenas</small></h2>${sel ? `<div class="poner">${O.pieza(sel)}<p><b>${esc(M.nombreObjeto(sel))}</b>Vale ${M.estimar(sel).exacto ? '' : 'como '}${c$(M.estimar(sel).centro)}. Si la pones aquí ya no se vende, pero sigue contando en tu patrimonio.</p>${boton('ponerSi', 'Ponerla en la vitrina', { cls: 'pri chico' })}${boton('ponerNo', 'Mejor no', { cls: 'sec chico' })}</div>`
      : dicho() || '<p class="intro">Cada sala que llenas le devuelve un recuerdo a tu abuelo, y a ti una ventaja para siempre.</p>'}
      <div class="salas">${B.SALAS.map(x => {
        const ab = B.abierta(x), ll = B.llena(x.id);
        return `<section class="sala ${ll ? 'llena' : ''} ${ab ? '' : 'tapada'}"><h3>${x.n}</h3><div class="nichos">${x.t.map(t => { const p = B.puestas(x.id).find(y => y.t === t), it = !p && ab && libre(t);
          return `<button class="nicho ${p ? 'ya' : it ? 'cabe' : ''} ${sel && sel.tipo === t ? 'on' : ''}" data-a="nicho" data-x="${t}" ${p ? `style="--r:${D.RAREZAS[p.r].c}"` : ''} ${ab ? '' : 'disabled'} title="${esc(p ? D.TIPO[t].nombres[Math.min(2, Math.floor(p.r / 2))] : 'Falta: ' + minus(D.TIPO[t].nombres[1]))}">${pieza(t, p?.r)}${it ? '<i>Poner</i>' : ''}</button>`; }).join('')}</div><p>${ab ? x.bt : `Se abre cuando ${[n < x.req && `llenes ${x.req} salas`, !s.enc.f.verdad && !s.infinito && 'sepas qué pasó aquella noche'].filter(Boolean).join(' y ')}.`}</p></section>`;
      }).join('')}</div>`;
  }

  /* ---------- decorar ---------- */
  const NIVEL = i => D.TIENDAS[i].n;
  function decorar() {
    const s = S(), d = s.bar.deco, r = U.ran || 'letrero', R = B.RANURAS[r], com = B.completo();
    const est = [...Object.keys(B.ESTILOS), ...(B.tieneDeco(r, 'todos') ? ['todos'] : [])];
    const fila = e => {
      const E = B.ESTILOS[e], tiene = B.tieneDeco(r, e), usa = d.usa[r] === e, p = B.PIEZAS[e][r], c = E ? B.costoDeco(r, e) : 0, cerrado = E && s.tienda < E.nivel;
      const t = usa ? 'Quitar' : tiene ? 'Poner' : `Comprar (${c$(c)})`, no = tiene ? '' : cerrado ? `Desde ${NIVEL(E.nivel)}` : s.efectivo < c ? 'No te alcanza' : '';
      return `<div class="pza ${usa ? 'on' : ''} ${cerrado && !tiene ? 'cerrada' : ''}" style="--e:${E?.c || '#ffc531'}"><img src="arte/adornos/${r}-${e}.webp" alt=""><p><b>${p[0]}</b>${p[1]}</p><em>${R.d(B.valorDeco(r, e))}</em>${boton('decora', t, { x: `${r},${e}`, cls: usa ? 'chico sec' : 'chico', off: !!no, por: no })}</div>`;
    };
    return `<div class="decora"><div class="dec-izq"><div class="previa"><div class="esc">${L.tienda(M.tienda().arte)}${L.adornos(d.usa)}</div></div>
        <div class="ranuras-d">${Object.entries(B.RANURAS).map(([k, x]) => `<button class="${k === r ? 'on' : ''}" data-a="ran" data-x="${k}"><b>${x.n}</b><span>${d.usa[k] ? B.PIEZAS[d.usa[k]][k][0] : 'Vacío'}</span></button>`).join('')}</div>
        <p class="combo ${com ? 'ya' : ''}">${com ? `<b>¡Estilo completo: ${minus(B.ESTILOS[com].n)}!</b> ${mayus(B.ESTILOS[com].bt.replace('Completo: ', ''))}` : `<b>Si las cuatro cosas combinan, hay premio.</b> ${mayus(Object.values(B.ESTILOS).filter(e => s.tienda >= e.nivel).map(e => `${minus(e.n)}: ${minus(e.bt.replace('Completo: ', '').replace(/\.$/, ''))}`).join('; '))}.`}</p>
        ${Object.values(d.usa).some(Boolean) ? `<dl class="ritmo">${Object.entries(B.RANURAS).filter(([k]) => d.usa[k]).map(([k, x]) => `<dt>${x.n}</dt><dd>${minus(x.d(B.valorDeco(k, d.usa[k])))}</dd>`).join('')}</dl>` : ''}</div>
      <div class="dec-der"><h2>${R.n} <small>Catálogo del Maestro Pinceles</small></h2><div class="rollo">${est.map(fila).join('')}</div></div></div>`;
  }

  /* ---------- el local de enfrente ---------- */
  function enfrente() {
    visto('enfrente'); const s = S(), r = s.bar.riv, so = B.socios(), rel = so ? 'Ya no te vigila: te saluda' : r.rel >= 6 ? 'Ya casi te sonríe' : r.rel >= 3 ? 'Te saluda con la ceja' : r.rel >= 0 ? 'Te vigila por la ventana' : r.rel >= -4 ? 'Te trae entre ojos' : 'Habla de ti con sus maniquíes';
    const J = B.JUGADAS[r.jug], op = J && r.resp >= 0 ? M.aqui(J.ops[r.resp][0]) : '', lleno = M.espacio() <= 0, quiere = i => B.activos().some(e => !B.sirven(e).length && (e.tipo ? e.tipo === i.tipo : e.cat === D.TIPO[i.tipo].cat && i.rareza >= (e.rar || 0))) ? 'Te lo encargaron' : B.faltaTipo(i.tipo) && !s.inv.some(y => y.tipo === i.tipo) ? 'Va en tu vitrina' : '';
    return `<div class="frente"><div class="fachada"><img src="arte/tienda/enfrente.webp" alt="" decoding="sync"><div class="cuerda" title="De quién es la clientela"><i style="left:${r.calle}%"></i><span>Renata</span><b>${so ? 'La clientela es de l[o|a]s dos: llega uno más cada día' : r.calle >= 72 ? 'La clientela es tuya: llega uno más cada día' : r.calle <= 28 ? 'La clientela es de ella: te llega uno menos' : r.calle > 50 ? 'La clientela se carga hacia ti' : r.calle < 50 ? 'La clientela se carga hacia ella' : 'La clientela está pareja'}</b><span>Tú</span></div></div>
      ${dicho()}<div class="frente-g"><div class="renata"><div class="ren-c">${P.cabeza('renata', 0, r.rel >= 3 ? 'feliz' : r.rel < -4 ? 'enojo' : 'normal')}<p><b>Renata Garra</b>${rel}</p></div>
        ${so ? `<p class="hist-r">En la esquina donde empezaron cuelga un solo letrero: <b>«Colmillo y Garra»</b>. Quedaron ${r.g} semanas a ${r.p}, y ya nadie lleva la cuenta.</p>` : `<div class="marcador"><div><b>${r.yo}</b>tuyos</div><span>${r.sem ? 'Tratos de esta semana' : 'Empiezan el lunes'}</span><div><b>${r.ella}</b>de ella</div></div>
        <p class="hist-r">${r.g + r.p ? `Semanas: ganaste ${r.g} y ella ${r.p}. ${r.hist.at(-1)[0] >= r.hist.at(-1)[1] ? 'Esta semana barre ella.' : 'Esta semana barres tú.'}` : 'Quien cierre menos tratos en la semana le barre su lado [al otro|a la otra].'}</p>`}
        ${J && !so ? `<div class="jug"><b>Su jugada: ${minus(M.aqui(J.n))}</b><p>${op ? `Le contestaste: ${minus(op)}.` : 'Hoy pasa a presumírtela. Ve pensando qué le contestas.'}</p></div>` : ''}</div>
      <div class="aparador"><h2>Su aparador <small>${so ? 'Precio de soci[o|a]. ' : ''}Cambia los lunes y los jueves</small></h2><div class="aps">${r.ap.length ? r.ap.map(i => { const q = quiere(i), no = lleno ? 'No te cabe' : s.efectivo < i.pide ? 'No te alcanza' : ''; return `<div class="ap" style="--r:${tono(i)}"><div class="ap-f">${O.pieza(i, '', true)}${q ? `<i>${q}</i>` : ''}</div><b>${esc(M.nombreObjeto(i))}</b><span>${rareza(i)}, ${minus(D.ESTADOS[i.estado].n)}. Le calculas ${c$(M.estimar(i).centro)}.</span>${boton('comprarE', $(i.pide), { x: i.id, cls: 'chico', off: !!no, por: no })}</div>`; }).join('') : `<p>${r.sem ? 'Ya le compraste todo. Se quedó viendo su aparador vacío, muy orgullosa.' : 'Todavía está acomodando. El lunes abre.'}</p>`}</div></div></div></div>`;
  }

  /* ---------- volados ---------- */
  const botonVolado = () => { const p = B.puedeVolado(U.oferta); return p ? boton('volado', `¿Un volado?<small>${p === 'ok' ? `${Math.round(B.pVolado() * 100)} % de ganar` : p}</small>`, { cls: 'chico volado', off: p !== 'ok' }) : ''; };
  const moneda = (lado, cls) => `<span class="moneda ${cls} ${lado}"><img src="arte/adornos/moneda-aguila.webp" alt=""><img src="arte/adornos/moneda-sol.webp" alt=""></span>`;
  function pVolado() {
    const v = U.vol, tu = $(U.oferta), su = v?.paso === 'pide' ? $(B.siPierdes(U.oferta)) : ''; if (!v) return '';
    return `<div class="velo vol-velo"><div class="papel volada">${moneda(v.cae || 'aguila', v.paso)}<div>${v.paso === 'pide' ? `<h2>¿Águila o sol?</h2><p>Si ganas, se cierra en <b>${tu}</b>. Si pierdes, en <b>${su}</b>, y sin hacer caras.</p><div class="fila izq">${boton('echar', 'Águila', { x: 'aguila', cls: 'pri' })}${boton('echar', 'Sol', { x: 'sol' })}${boton('volNo', 'Mejor no', { cls: 'sec chico' })}</div>`
      : `<h2>${v.paso === 'gira' ? 'Va volando…' : v.cae === 'aguila' ? '¡Águila!' : '¡Sol!'}</h2><p>${v.paso === 'gira' ? `Pediste ${v.lado === 'aguila' ? 'águila' : 'sol'}.` : v.gano ? 'Ganaste. Se cierra en tu precio.' : 'Perdiste. Un trato es un trato.'}</p>`}</div></div></div>`;
  }

  /* ---------- lotería de los jueves ---------- */
  const naipe = (c, cls = '', extra = '') => { const [q, id, n] = B.CARTAS[c]; return `<span class="naipe ${cls}" style="--n:${['#e8177f', '#14b8a8', '#ffc531', '#2450c4', '#ff8a1f', '#6d2bb0', '#2f9e4a'][c % 7]}"><em>${c + 1}</em><span class="nai-f">${q === 'g' ? P.cabeza(id) : O.svg(id, '', 4)}</span><b>${n}</b>${extra}</span>`; };
  const falta = (t, puse) => Math.min(...B.LINEAS.map(l => l.filter(k => !puse.includes(t[k])).length));
  const GANA = { nadie: 'Se acabó la baraja y nadie gritó. El Sonido Guajolotrón revisa si traía prendido el micrófono. A cada quien se le regresa lo suyo.', fortuna: '«¡Buenas! …¿Sí? Revisen otra vez, no vaya a ser.» Llora, abraza a todos y se le cae la olla en el pie.', luzbel: '«Buenas», dice, sin levantar la voz. Sus frijoles huelen a azufre. «Es que tengo muchísima suerte.»', renata: '«Buenas. Y con tu lápiz.» Cuenta el dinero dos veces, viéndote a ti.', abuelo: '«¡Buenas, [joven|señorita]!» Don Beto revisa su tabla. Es la del dominó. Aun así, ganó.', chamaco: '«¡BUENAS!» El Pecas ya se había comido tres frijoles. Se los perdonan.' };
  const ANIMO = ['El Sonido Guajolotrón revuelve la baraja con todo y eco.', '¡Corre y se va corriendo con…!'];
  function pLoteria() {
    const s = S(), j = s.bar.lot.j, vivo = j && !U.lotNueva, fig = `<div class="lot-son">${P.cabeza('sonidero', 0, vivo && j.fin ? 'feliz' : 'normal')}</div>`;
    if (!vivo) {
      U.lotTablas ??= B.tablas(); U.lotSel ??= 0; const c = B.entrada(), reto = s.bar.lot.reto === 'luzbel';
      return `${fondo('lejos', 'lugar/plaza')}${hud()}<div class="lot-antes"><h1>Lotería en la plaza</h1><p>${reto ? 'Luzbel ya apartó lugar enfrente de ti. Trae frijoles propios. Si le ganas, suelta la suerte de la tía.' : 'Escoge tu tabla. Gana quien haga primero una línea, las cuatro esquinas o el cuadrito de en medio.'}</p>
        <div class="tablas">${U.lotTablas.map((t, i) => `<button class="tablita ${i === U.lotSel ? 'on' : ''}" data-a="lotSel" data-x="${i}" title="Tabla ${i + 1}">${t.map(k => naipe(k)).join('')}</button>`).join('')}</div>
        <div class="fila">${boton('lotVa', `Sentarme (${$(c)})<small>Si ganas te llevas ${$(c * 4)}</small>`, { x: 'solo', cls: 'pri', off: s.efectivo < c, por: s.efectivo < c ? 'No te alcanza' : '' })}${boton('lotVa', `Que Tía Fortuna me marque<small>No se le va una, pero cobra: te tocan ${$(c * 4 * .8)}</small>`, { x: 'ayuda', off: s.efectivo < c })}${boton('lotFuera', 'Hoy no', { cls: 'sec' })}</div></div>`;
    }
    const c = j.i ? j.mazo[j.i - 1] : null, ya = B.cantadas(j), gano = j.fin === 'tu', linea = B.lineaDe(j.tabla, j.puse.filter(x => ya.includes(x)));
    const caso = j.fin ? gano ? `«¡Buenas!» La plaza aplaude, unos con ganas y otros por educación. Te llevas ${$(j.premio)}.` : GANA[j.fin] || `«¡Buenas!», grita ${nom(j.fin)}. La plaza suspira y sacude los frijoles.` : U.lotDice || (c == null ? ANIMO[0] : `${B.CARTAS[c][3]}`);
    return `${fondo('atras', 'lugar/plaza')}${hud()}<div class="lot-mesa">
      <div class="tabla-l ${j.fin ? 'fin' : ''}">${j.tabla.map((k, i) => `<button data-a="lotMarca" data-x="${k}" class="${j.puse.includes(k) ? 'puse' : ''} ${j.linea?.includes(i) ? 'gana' : ''} ${U.lotNo === k ? 'nel' : ''}" title="${esc(B.CARTAS[k][2])}">${naipe(k, '', j.puse.includes(k) ? '<img class="frijol" src="arte/adornos/frijol-1.webp" alt="">' : '')}</button>`).join('')}</div>
      <div class="canta">${c == null ? '<span class="naipe reverso grande"></span>' : naipe(c, `grande ${U.lotSale ? 'sale' : ''}`)}<div class="salio">${ya.slice(0, -1).slice(-5).reverse().map(x => naipe(x)).join('')}</div>
        <div class="pregon">${fig}<p>${c != null && !j.fin && !U.lotDice ? `<b>¡${B.CARTAS[c][2]}!</b> ` : ''}${esc(caso)}</p></div>
        <div class="fila">${j.fin ? boton('lotFin', 'Volver al changarro', { cls: 'pri' }) : `${boton('lotBuenas', '¡Buenas!', { cls: `pri gordo ${linea ? 'late' : ''}` })}${boton('lotOtra', c == null ? 'Que empiece' : 'Otra carta')}${boton('lotAuto', U.lotAuto ? 'Pausa' : 'Que cante solo', { cls: 'sec chico' })}`}</div></div>
      <div class="mesa-r"><div class="olla"><b>${$(j.ayuda ? j.bote * .8 : j.bote)}</b><span>en la olla</span></div>${j.riv.map(r => { const f = falta(r.t, ya); return `<div class="riv-l ${j.fin === r.cara ? 'gano' : ''}">${P.cabeza(r.cara, 0, j.fin === r.cara ? 'feliz' : j.fin ? 'enojo' : f <= 1 ? 'piensa' : 'normal')}<p><b>${nom(r.cara)}</b>${j.fin ? j.fin === r.cara ? '¡Ganó!' : 'Será el otro jueves' : f === 0 ? 'No se ha dado cuenta…' : f === 1 ? 'Le falta una' : `Le faltan ${f}`}</p></div>`; }).join('')}<p class="ayuda-l">${j.ayuda ? 'Tía Fortuna te marca los frijoles.' : 'Toca la carta de tu tabla cuando la canten.'} Con una línea, grita «¡Buenas!».</p></div></div>`;
  }
  let tLot = null;
  function ticLot(ms = 0) { clearTimeout(tLot); const j = S()?.bar?.lot.j; if (U.modo !== 'loteria' || !U.lotAuto || !j || j.fin || U.lotNueva) return; tLot = setTimeout(() => { if (U.menu || document.hidden) return ticLot(); if (CEL.toca()) return ticLot(90); cantar(); }, ms || (j.ayuda ? 2300 : 3300)); }
  function cantar() {
    const j = S()?.bar.lot.j; if (!j || j.fin || U.modo !== 'loteria') return; const c = B.canta(); U.lotDice = ''; U.lotNo = null; U.lotSale = true;
    if (c == null) { U.lotAuto = false; guardar(); return pintar(); }
    A.fx('hoja'); if (j.fin) { A.fx(j.fin === 'luzbel' ? 'trueno' : 'enojo', 350); U.lotAuto = false; } guardar(); pintar(); U.lotSale = false; ticLot();
  }

  const ACC = {
    sub(x) { const [t, k] = x.split(','); U.sub[t] = k; U.mismaTab = false; U.dicho = null; A.fx('clic'); pintar(); },
    mes(x) { U.mes = Math.max(0, (U.mes || 0) + +x); A.fx('hoja'); pintar(); },
    repasar() { S().hist.cola.unshift('cap5'); u.cuento(); }, vieron() { U.vieron = !U.vieron; U.mismaTab = false; A.fx('hoja'); pintar(); },
    entregarE(x) { const [e, i] = x.split(',').map(Number), r = B.entregar(e, i); if (!r) return; U.dicho = [r.t, r.mal ? 'mal' : 'bien']; A.fx(r.mal ? 'enojo' : 'caja'); if (!r.mal) confeti(); guardar(); pintar(); },
    nicho(t) {
      const p = B.puestas(B.deSala(t).id).find(x => x.t === t), it = !p && S().inv.filter(i => i.tipo === t && cabe(i)).sort((a, b) => M.valorAparente(a) - M.valorAparente(b))[0]; U.dicho = null;
      if (it) { U.poner = it.id; A.fx('oferta'); return pintar(); } U.poner = null; A.fx('clic');
      U.dicho = p ? [`${D.TIPO[t].nombres[Math.min(2, Math.floor(p.r / 2))]}. ${D.TIPO[t].dato}`] : [`Aquí va: ${minus(D.TIPO[t].nombres[1])}. Cualquiera sirve, mientras no sea pirata.`]; pintar();
    },
    ponerNo() { U.poner = null; pintar(); },
    ponerSi() {
      const r = B.poner(U.poner); U.poner = null; if (!r.ok) { U.dicho = [r.por, 'mal']; A.fx('miau'); guardar(); return pintar(); }
      U.dicho = [r.llena ? `«${r.sala.n}» está completa. ${r.sala.bt} Mañana, a ver de qué se acuerda tu abuelo.` : `Queda junto a ${B.puestas(r.sala.id).length > 1 ? 'las otras' : 'nada, por ahora'}. El gato la acomoda con la cola.`, 'bien'];
      A.fx(r.llena ? 'favor' : 'compra'); if (r.llena) confeti(70); guardar(); pintar();
    },
    ran(x) { U.ran = x; A.fx('clic'); pintar(); },
    decora(x) { const [r, e] = x.split(','), tenia = B.tieneDeco(r, e), antes = B.completo(); if (!B.decorar(r, e)) return; A.fx(tenia ? 'clic' : 'compra'); if (B.completo() && !antes) { A.fx('logro', 200); confeti(70); } guardar(); pintar(); },
    comprarE(x) { const it = B.comprarEnfrente(+x); if (!it) return; U.dicho = [M.elegir(['Renata te lo envuelve en papel de su tienda, con el logotipo para afuera.', '«Gracias por su preferencia», dice, disfrutando cada letra.', 'Te lo cobra, te lo empaca y te guiña un ojo. Fue el izquierdo. O le entró algo.', '«¿Se lo pongo para regalo o para competencia?»']), 'bien']; A.fx('compra'); guardar(); pintar(); },
    volado() { U.vol = { paso: 'pide' }; U.cine = ''; A.fx('oferta'); pintar(); }, volNo() { U.vol = null; pintar(); },
    echar(lado) {
      if (U.vol?.paso !== 'pide') return; const r = B.volado(U.oferta); if (!r) { U.vol = null; return pintar(); }
      const v = U.vol = { paso: 'gira', lado, gano: r.gano, cae: r.gano ? lado : lado === 'sol' ? 'aguila' : 'sol' }; guardar(); A.fx('moneda'); pintar();
      const cierra = () => { if (U.vol !== v) return; U.vol = null; resolver(r.r, `Cayó ${v.cae === 'sol' ? 'sol' : 'águila'}: ${v.gano ? 'ganaste' : 'perdiste'} el volado. `); };
      if (quieto) return cierra(); setTimeout(() => { if (U.vol !== v) return; v.paso = 'cae'; A.fx(v.gano ? 'favor' : 'enojo'); pintar(); setTimeout(cierra, 1300); }, 1500);
    },
    irLoteria() { const j = S().bar.lot.j; Object.assign(U, { modo: 'loteria', lotNueva: !j || !!j.fin || !(S().bar.lot.ult === S().dia), lotTablas: null, lotSel: 0, lotAuto: false, lotDice: '', lotNo: null }); A.fx('puerta'); A.pregon?.('loteria'); pintar(); },
    lotSel(x) { U.lotSel = +x; A.fx('clic'); pintar(); }, lotFuera() { U.modo = 'cierre'; pintar(); },
    lotVa(x) { if (!U.lotTablas) return; if (!B.sentarse(U.lotTablas[U.lotSel], x === 'ayuda')) return avisar('Hoy ya no se puede.', 'mal'); U.lotNueva = false; U.lotAuto = true; U.lotTablas = null; A.fx('compra'); guardar(); pintar(); ticLot(); },
    lotOtra() { cantar(); }, lotAuto() { U.lotAuto = !U.lotAuto; pintar(); ticLot(); },
    lotMarca(x) { const j = S().bar.lot.j; if (j.fin) return; const r = B.marcar(+x); U.lotNo = r ? null : +x; A.fx(r === 'pone' ? 'frijol' : 'clic'); if (!r) U.lotDice = 'Esa todavía no sale. Tranquilidad y frijoles.'; else if (r === 'pone') U.lotDice = ''; guardar(); pintar(); U.lotNo = null; },
    lotBuenas() {
      const r = B.buenas(); if (!r) return; U.lotAuto = r.ok ? false : U.lotAuto;
      if (r.ok) { A.fx('victoria'); confeti(80); U.lotDice = ''; } else { A.fx('enojo'); U.lotDice = M.elegir(['¡Falsa alarma! La plaza completa te voltea a ver. Hasta el perro.', '¿Buenas qué? ¡Buenas noches será!', 'Todavía no hay línea. Tía Fortuna te da una palmadita de colega.']); }
      guardar(); pintar(); if (!r.ok) ticLot();
    },
    lotFin() { U.modo = 'cierre'; U.lotAuto = false; clearTimeout(tLot); guardar(); pintar(); },
  };
  const hojas = {
    diario: cap => partida('diario', [['cap', 'Capítulo', cap], B.hay('boletas') && ['boletas', 'Las siete boletas', boletas], B.hay('boletas') && ['noche', 'Aquella noche', noche], ['fechas', 'Calendario', fechas]]),
    encargos, vitrina, enfrente, local: (mudar, casa) => partida('local', [['mudar', 'Mudarme', mudar], B.hay('decorar') && ['decorar', 'Decorar', decorar], ['casa', 'Mi casa', casa]]),
    catalogo: (cartas, logros) => partida('catalogo', [['cartas', 'Tu tabla', cartas], ['logros', 'Logros', logros]]),
  };
  return { ACC, hojas, tabs, rincon, pLoteria, pVolado, botonVolado, ticLot, naipe, sirve, loteriaHoy };
};
