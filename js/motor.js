/* Con Colmillo: reglas del juego. No toca la pantalla, así se puede simular en Node. */
globalThis.MOTOR = (() => {
  const D = globalThis.DATOS, GE = globalThis.GENTE, BA = () => globalThis.BARRIO;   // BARRIO: encargos, vitrina, fechas y el local de enfrente
  const R = D.REGLAS;
  let S = null;

  /* ---------- azar reproducible ---------- */
  function azar() {
    S.rng = (S.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const entre = (a, b) => a + azar() * (b - a);
  const entero = (a, b) => Math.floor(entre(a, b + 1));
  const prob = p => azar() < p;
  const elegir = a => a[Math.floor(azar() * a.length)];
  const gauss = () => (azar() + azar() + azar() + azar() - 2) * 1.0; // aprox. entre -2 y 2
  function pesado(arr, peso) {
    const ps = arr.map(peso), tot = ps.reduce((a, b) => a + b, 0);
    let x = azar() * tot;
    for (let i = 0; i < arr.length; i++) { x -= ps[i]; if (x <= 0) return arr[i]; }
    return arr[arr.length - 1];
  }
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  function redondear(v) {
    if (v <= 0) return 0;
    if (v < 20) return Math.max(1, Math.round(v));
    if (v < 200) return Math.round(v / 5) * 5;
    const paso = Math.pow(10, Math.floor(Math.log10(v)) - 1) / 2;
    return Math.round(v / paso) * paso;
  }

  /* ---------- partida ---------- */
  const ESC = [1, 1.5, 3, 6, 13, 30, 80, 200]; // linaje: los objetos crecen con tu local
  const LINAJE = ['', '', 'Con papeles', 'Con papeles', 'De galería', 'De galería', 'De colección privada', 'De colección privada'];

  function nueva({ nombre = 'Colmillo', dif = 'normal', semilla = Date.now() } = {}) {
    S = {
      v: 3, nombre, dif, rng: semilla | 0, sig: 1,
      dia: 1, fase: 'manana', efectivo: D.DIFICULTADES[dif].efectivo, rep: 0, tienda: 0,
      hab: { carisma: 1, competencia: 1, percepcion: 1, suerte: 0 }, habHoy: false,
      inv: [], emp: [], candidatos: [], prestamos: [], inversiones: [], lujos: [], clientes: [],
      moda: [], noticia: null, subasta: null, avisos: [],
      efectos: { clientes: 0, clientesHasta: 0 },
      enc: { vistos: {}, pend: [], f: {}, ultimo: 0 },
      fragmentos: [], reliquia: null,
      logros: {}, catalogo: {}, historial: [],
      ...nuevos(), bar: BA()?.nuevo(),
      stats: { compras: 0, ventas: 0, gangas: 0, falsosVistos: 0, empenosCobrados: 0, subastas: 0, ganancia: 0, mejorVenta: 0, semanas: 0 },
      hoy: null, final: null, infinito: false, diaMudanza: 1,
    };
    // mercancía heredada para poder vender desde el primer día
    ['radio', 'guantes'].forEach((t, i) => {
      const it = genObjeto({ tipo: t, rareza: i, seguro: true });
      it.costo = 0; it.estado = 2; it.props = [];
      S.inv.push(it); catalogar(it);
    });
    manana();
    return S;
  }
  const cargar = s => {
    S = s; if (S && !(S.v >= 2)) migrar();
    if (S && BA()) { if (!S.bar) BA().alcanza(); else BA().completa(S.bar, BA().nuevo()); S.v = 3; }   // partidas de antes: se les agrega lo nuevo sin tocar lo que ya tenían
    const H = globalThis.HISTORIA; if (S && H) S.enc.pend = S.enc.pend.filter(p => H.E[p.id]);
    const v = S?.hoy?.visita;            // al cargar, la visita vuelve a apuntar al objeto del almacén
    if (v?.item) v.item = S.inv.find(i => i.id === v.item.id) || v.item;
    return S;
  };
  const estado = () => S;
  /** Lo que se agregó en la versión 2: rachas de rareza, objetos con poder y la historia del abuelo. */
  const nuevos = () => ({ rac: [0, 0, 0], ultimos: [], mag: { tuvo: {}, huevo: 0 }, hist: { cap: 1, pag: [], favores: [], cola: ['prologo', 'cap1'], ultDios: 0, resuelto: null } });
  const vestir = c => { const p = GE.P[c.cara]; Object.assign(c, { nombre: p.n, g: p.g, rasgos: [...p.rasgos] }); c.sabidos = (c.sabidos || []).filter(x => c.rasgos.includes(x)); c.variante = (c.variante || 0) % p.ropa; return c; };
  /** Partidas de la versión 1: junta en una sola persona a todos los que traían la misma cara. */
  function migrar() {
    const por = {}, va = {}, peso = c => Math.abs(c.rel) * 10 + c.visitas + (S.inv.some(i => i.empeno?.cliente === c.id) ? 100 : 0);
    for (const c of S.clientes) { if (!GE.P[c.cara]) c.cara = 'turista'; const q = por[c.cara]; if (!q) { por[c.cara] = c; continue; } const a = peso(c) > peso(q) ? c : q, b = a === c ? q : c; a.visitas += b.visitas; a.hoy = Math.max(a.hoy, b.hoy); va[b.id] = a.id; por[c.cara] = a; }
    const real = id => { while (va[id] != null) id = va[id]; return id; };
    S.clientes = Object.values(por).map(vestir);
    S.inv.forEach(i => { if (i.empeno) i.empeno.cliente = real(i.empeno.cliente); });
    S.enc.pend.forEach(p => { if (p.datos?.cliente != null) p.datos.cliente = real(p.datos.cliente); });
    if (S.hoy?.visita?.cliente != null) S.hoy.visita.cliente = real(S.hoy.visita.cliente);
    const oc = new Set();
    S.emp.forEach(e => { const id = GE.CHAMBA[e.tipo].find(x => !oc.has(x)) || GE.CLIENTELA.find(x => !oc.has(x)); oc.add(id); Object.assign(e, { cara: id, nombre: GE.P[id].n, g: GE.P[id].g, variante: 0 }); });
    Object.assign(S, nuevos(), { v: 2 }); S.hist.cap = S.tienda >= 6 ? 4 : S.tienda >= 4 ? 3 : S.tienda >= 2 ? 2 : 1; S.hist.cola = ['prologo', 'cap' + S.hist.cap];
    S.candidatos = Array.from({ length: 4 }, candidato).filter(Boolean);
    if (S.subasta && S.subasta.tipo !== 'venta' && !S.subasta.hecha) S.subasta = nuevaSubasta(S.subasta.tipo);
  }

  const tienda = () => D.TIENDAS[S.tienda];
  const dif = () => D.DIFICULTADES[S.dif];
  const semana = (d = S.dia) => Math.floor((d - 1) / 7) + 1;
  const diaSemana = (d = S.dia) => (d - 1) % 7;

  function bono(k) {
    return Math.min(3, S.emp.filter(e => D.EMPLEADOS[e.tipo].hab === k).reduce((a, e) => a + e.est, 0));
  }
  /* ---------- ventajas y poderes ---------- */
  const ventaja = i => S.tienda >= i;                                                   // cada local conserva las ventajas de los anteriores
  const magico = id => S.inv.find(i => i.tipo === id && !i.trabajo);
  const mag = id => { const i = magico(id); return i ? (i.limpio ? 0.5 : 1) : 0; };     // 1 = con todo su poder; 0.5 = ya le hicieron limpia
  const malo = id => { const i = magico(id); return !!i && !i.limpio; };
  const poderes = k => S.inv.filter(i => i.poder === k && !i.empeno && !i.trabajo).length;
  const media = () => Math.sqrt(tienda().banda[0] * tienda().banda[1]);                 // lo que cuesta una pieza típica en tu local
  const interes = () => ventaja(5) ? 0.4 : R.interesEmpeno;
  const hab = k => S.hab[k] + bono(k) + (k === 'suerte' ? Math.round(3 * mag('herradura')) + Math.min(3, poderes('suerte')) + (BA()?.bonos().suerte || 0) : 0) + (k === 'competencia' ? BA()?.bonos().ojo || 0 : 0);
  const empleado = tipo => S.emp.filter(e => e.tipo === tipo).sort((a, b) => b.est - a.est)[0] || null;

  function fama() {
    const p = Object.values(S.hab).reduce((a, b) => a + b, 0) - 3 + S.tienda;
    let i = 0; D.FAMA_MIN.forEach((m, k) => { if (p >= m) i = k; });
    return { i, n: D.FAMA[i], puntos: p, sig: D.FAMA_MIN[i + 1] ?? null };
  }
  const reputacion = () => D.REPUTACION.find(([m]) => S.rep < m)?.[1] ?? 'Respetable';
  function cambiarRep(d) { S.rep = limitar(S.rep + d, -100, 100); }

  /* ---------- objetos ---------- */
  const PISO = [1, 1, 1.4, 2.4, 4, 8], TECHO = [1, 1, 1.15, 1.6, 2.4, 4];
  function genObjeto(o = {}) {
    const esc = o.esc ?? ESC[S.tienda];
    const [lo, hi] = o.banda ?? tienda().banda;
    const su = hab('suerte');
    const pesos = R.rareza.map((p, i) => p * Math.pow(1 + su * 0.035, i) * (ventaja(7) && i >= 3 ? 1.35 : 1) * (i >= 2 ? BA()?.bonos().raro || 1 : 1));
    const rs = [0, 1, 2, 3, 4, 5].filter(r => (o.rareza == null || r === o.rareza) && (o.rarMin == null || r >= o.rarMin));
    const extra = prob(0.04 + su * 0.004) ? 4 : 1, tipos = D.TIPOS.filter(t => (!o.tipo || t.id === o.tipo) && (!o.cat || t.cat === o.cat));
    const val = (t, r) => t.base * D.RAREZAS[r].m * esc * 0.75;
    // lo raro vive en la parte cara de tu local, y hasta se sale tantito
    const caben = r => tipos.filter(t => val(t, r) >= lo * PISO[r] && val(t, r) <= hi * Math.max(TECHO[r], extra));
    let r = pesado(rs, x => pesos[x]), ts = caben(r);
    if (!ts.length) { const otra = rs.filter(x => caben(x).length).sort((a, b) => Math.abs(a - r) - Math.abs(b - r) || a - b)[0]; if (otra != null) { r = otra; ts = caben(r); } }
    if (!ts.length) { const lejos = t => Math.abs(Math.log(val(t, r) / Math.sqrt(lo * hi))); ts = [...tipos].sort((a, b) => lejos(a) - lejos(b)).slice(0, 3); }
    const op = { r, t: pesado(ts, t => S.ultimos.includes(t.id) ? 0.1 : 1) };
    S.ultimos = [op.t.id, ...S.ultimos].slice(0, 12);
    const it = {
      id: S.sig++, tipo: op.t.id, rareza: op.r, esc, linaje: LINAJE[ESC.indexOf(esc)] || '',
      estado: pesado([0, 1, 2, 3, 4], i => [12, 22, 30, 24, 12][i]),
      props: [], falso: false, falsoSabido: false, autentico: false, replica: false, robado: false, robadoSabido: false,
      ruido: limitar(gauss() * 0.7, -1, 1), valorSabido: false, afinado: false,
      costo: 0, dia: S.dia, empeno: null, trabajo: null, historiaFalsa: false,
    };
    if (prob(0.1)) it.props.push({ k: 'dueno', t: elegir(D.DUENOS) });
    if (prob(0.1)) it.props.push({ k: 'suceso', t: elegir(D.SUCESOS) });
    if (!o.seguro) {
      if (prob(o.pFalso ?? (0.08 + Math.min(0.1, op.r * 0.025)))) it.falso = true;
      if (o.robado) it.robado = true;
      if (!it.falso && S.dia >= 5 && prob(0.045 + fama().i * 0.008)) { it.poder = pesado(['suerte', 'hechizo', 'maldito'], k => ({ suerte: 30, hechizo: 30, maldito: 40 })[k]); it.poderSabido = false; }
    }
    return it;
  }
  /** Lo que normalmente cae en tu local, para no pedir imposibles. */
  function tiposDeAqui() { const esc = ESC[S.tienda], [lo, hi] = tienda().banda; return D.TIPOS.filter(t => [0, 1, 2].some(r => { const v = t.base * D.RAREZAS[r].m * esc * 0.75; return v >= lo * PISO[r] && v <= hi * TECHO[r]; })); }
  /** Entre más tiempo pasa sin que caiga algo bueno, más cerca está. */
  function racha() {
    S.rac = S.rac.map(n => n + 1);
    const i = [2, 1, 0].find(k => S.rac[k] > R.racha[k]);
    return i == null ? {} : { rarMin: i + 2 };
  }
  const anotaRacha = r => { S.rac = S.rac.map((n, k) => r >= k + 2 ? 0 : n); };
  /** Los objetos con poder son únicos: si ya tuviste uno, no vuelve a salir. */
  const falta = id => !S.mag.tuvo[id];
  function objetoMagico(id) {
    const t = D.TIPO[id];
    return { id: S.sig++, tipo: id, rareza: 5, esc: 1, linaje: '', estado: 4, props: [], magia: t.clase, vf: redondear(media() * t.valor), falso: false, falsoSabido: false, autentico: true, replica: false,
      robado: false, robadoSabido: false, ruido: limitar(gauss() * 0.7, -1, 1), valorSabido: false, afinado: false, costo: 0, dia: S.dia, empeno: null, trabajo: null, historiaFalsa: false };
  }
  function guardarMagia(it) { S.mag.tuvo[it.tipo] = S.dia; if (it.tipo === 'guajolote') S.mag.huevo = S.dia; }
  const costoLimpia = it => redondear(Math.max(media() * 0.4, valorAparente(it) * 0.1));
  const maldito = it => it.magia === 'maldito' && !it.limpio || it.poder === 'maldito' && it.poderSabido;
  function limpiar(id, gratis) {
    const it = buscar(id); if (!it || !maldito(it) || it.empeno || it.trabajo) return false;
    if (!gratis) { const c = costoLimpia(it); if (!empleado('hipnotista') || S.efectivo < c) return false; S.efectivo -= c; }
    if (it.magia) it.limpio = true; else it.poder = 'suerte';
    S.enc.f.limpia = true; return true;
  }

  /** Escoge al azar entre lo que hace más que no sale. `libres`: cuántas quedan siempre disponibles. */
  function sinRepetir(lista, llave, libres, vale = () => true) {
    const ya = Array.isArray(S.hist[llave]) ? S.hist[llave] : (S.hist[llave] = []), puede = lista.filter(vale), op = puede.filter(x => !ya.includes(lista.indexOf(x))), x = elegir(op.length ? op : puede);
    ya.push(lista.indexOf(x)); while (ya.length > lista.length - libres) ya.shift(); return x;
  }
  /** «de» y «a» con su contracción: del Grasitas, al Volador, de Doña Chelo. */
  const de = t => /^el /i.test(t) ? 'del ' + t.slice(3) : 'de ' + t, al = t => /^el /i.test(t) ? 'al ' + t.slice(3) : 'a ' + t;
  /** El nombre antes de un verbo: «Don Momio, de Guanajuato, volvió…». Si trae coma, se cierra. */
  const suj = t => t.includes(',') ? t + ',' : t;
  /** Une una lista: «retro y joyas», pero «arte e historia». */
  const junta = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (/^h?[ií](?![aeo])/i.test(a[a.length - 1]) ? ' e ' : ' y ') + a[a.length - 1];
  function nombreObjeto(it) {
    const t = D.TIPO[it.tipo];
    const n = t.nombres[Math.min(2, Math.floor(it.rareza / 2))];
    return it.replica ? `${n} (réplica)` : n;
  }
  const multProps = it => [1, 1.5, 2.4][it.props.length];
  function valorAparente(it) {
    if (it.vf) return it.vf * D.ESTADOS[it.estado].m;
    return D.TIPO[it.tipo].base * D.RAREZAS[it.rareza].m * D.ESTADOS[it.estado].m * it.esc * multProps(it) * (it.replica ? 0.1 : 1);
  }
  function valorReal(it) {
    const props = it.historiaFalsa ? [1, 1, 1.5][it.props.length] / multProps(it) : 1;
    return valorAparente(it) * props * (it.falso ? 0.1 : 1);
  }
  const modaDe = cat => S.moda.filter(m => m.cat === cat).reduce((a, m) => a * m.mult, 1);

  /** Lo que tú crees que vale. Mientras más competencia, más cerrado el rango. */
  function estimar(it) {
    const moda = modaDe(D.TIPO[it.tipo].cat);
    if (it.valorSabido) {
      const v = redondear(valorReal(it) * moda);
      return { min: v, max: v, centro: v, exacto: true };
    }
    const base = valorAparente(it) * moda * (it.falso && it.falsoSabido ? 0.1 : 1);
    const err = it.afinado ? 0.06 : 0.40 * (1 - Math.min(12, hab('competencia')) / 13) + 0.04;
    const centro = base * (1 + it.ruido * err * 0.75);
    return { min: redondear(centro * (1 - err)), max: redondear(centro * (1 + err)), centro: redondear(centro), exacto: false };
  }
  function examinar(it) {
    const p = hab('percepcion');
    if (!it.falsoSabido && !it.autentico && !it.replica && prob(0.18 + p * 0.065)) {
      if (it.falso) { it.falsoSabido = true; S.stats.falsosVistos++; } else it.autentico = true;
    }
    if (it.robado && !it.robadoSabido && prob(0.25 + p * 0.06)) it.robadoSabido = true;
    if (it.poder && !it.poderSabido && prob(0.2 + p * 0.06)) it.poderSabido = true;
    if (mag('gusano')) { if (it.falso && !it.falsoSabido) { it.falsoSabido = true; S.stats.falsosVistos++; it.soplo = true; } if (it.robado && !it.robadoSabido) { it.robadoSabido = true; it.soplo = true; } }
  }
  function catalogar(it) {
    if (it.magia) return;
    const a = S.catalogo[it.tipo];
    if (a == null || a < it.rareza) S.catalogo[it.tipo] = it.rareza;
  }
  const espacio = () => tienda().inv - S.inv.length;
  const buscar = id => S.inv.find(i => i.id === id);
  const libres = () => S.inv.filter(i => !i.empeno && !i.trabajo);
  const quitar = id => { S.inv = S.inv.filter(i => i.id !== id); };

  /* ---------- clientes ---------- */
  /** Quién anda ocupado: trabaja contigo o está pidiendo chamba. */
  const ocupado = cara => S.emp.some(e => e.cara === cara) || S.candidatos.some(e => e.cara === cara);
  /** La ficha de una persona; si no la conocías, la da de alta. */
  function persona(cara) {
    let c = S.clientes.find(x => x.cara === cara);
    if (!c) { c = vestir({ id: S.sig++, cara, variante: 0, sabidos: [], rel: 0, visitas: 0, recuerdo: null, hoy: 0 }); S.clientes.push(c); }
    return c;
  }
  const conocidos = () => S.clientes.filter(c => GE.P[c.cara].z);
  function llegaCliente() {
    const z = String(Math.floor(S.tienda / 2)), fam = fama().i, cabe = id => !ocupado(id) && GE.P[id].fama <= fam && !vino(id);
    const nuevas = GE.CLIENTELA.filter(id => GE.P[id].z.includes(z) && cabe(id) && !S.clientes.some(c => c.cara === id && c.visitas));
    // los conocidos regresan, pero nunca de un día para otro
    const dias = c => S.dia - c.hoy, vuelven = conocidos().filter(c => c.visitas && cabe(c.cara) && dias(c) >= 4);
    const nuevo = nuevas.length && (!vuelven.length || prob(vuelven.length < 6 ? 0.85 : 0.6));
    let c;
    // los primeros días llegan antes los que ya tienen voz grabada, para que se oiga pronto
    const conVoz = S.dia <= 3 ? nuevas.filter(id => globalThis.VOCES?.hay.includes(id + '-s')) : [];
    if (nuevo) c = persona(elegir(conVoz.length && prob(S.dia === 1 ? 1 : 0.4) ? conVoz : nuevas));
    else { const l = vuelven.length ? vuelven : conocidos().filter(x => x.hoy !== S.dia && cabe(x.cara)); c = l.length ? pesado(l, x => Math.min(16, dias(x)) ** 1.5 * (x.rel + 4) * (GE.P[x.cara].z.includes(z) ? 1 : 0.35)) : persona(elegir(GE.CLIENTELA.filter(cabe).length ? GE.CLIENTELA.filter(cabe) : GE.CLIENTELA.filter(x => !ocupado(x)))); }
    c.visitas++; c.hoy = S.dia; c.variante = (c.visitas - 1) % GE.P[c.cara].ropa;
    const p = hab('percepcion');
    c.rasgos.forEach(r => { if (!c.sabidos.includes(r) && prob(0.28 + p * 0.065 + (BA()?.bonos().lengua || 0))) c.sabidos.push(r); });
    return c;
  }
  const cliente = id => S.clientes.find(c => c.id === id);
  const tiene = (c, r) => c.rasgos.includes(r);
  const leGusta = (c, it) => GE.P[c.cara]?.gustos.includes(D.TIPO[it.tipo].cat);
  function relacion(c, d, recuerdo) { c.rel = limitar(c.rel + d, -3, 3); if (recuerdo) c.recuerdo = recuerdo; }

  /* ---------- regateo ---------- */
  function abrirTrato(modo, it, c, repetido) {
    const car = hab('carisma');
    const m = dif().margen;
    const moda = modaDe(D.TIPO[it.tipo].cat);
    const V = valorAparente(it) * (modo === 'venta' ? moda : Math.sqrt(moda));
    const k = tiene(c, 'competente') ? 0.05 : tiene(c, 'despistado') ? 0.40 : 0.16;
    let P = V * Math.exp(limitar(gauss(), -1.6, 1.6) * k);
    let lim, precio;
    if (modo === 'venta') {
      let f = R.venta;
      if (tiene(c, 'codicioso')) f *= 0.86;
      if (tiene(c, 'desesperado')) f *= 1.14;
      if (tiene(c, 'coleccionista')) f *= 1.32;
      const cat = D.TIPO[it.tipo].cat;
      f *= (ventaja(1) ? 1.06 : 1) * (ventaja(3) && (cat === 'arte' || cat === 'musica') ? 1.12 : 1) * (ventaja(4) && it.rareza >= 2 ? 1.12 : 1);
      f *= (1 + 0.18 * mag('violindiablo')) * (1 + 0.06 * mag('sanantonio')) * (leGusta(c, it) ? 1.1 : 1);
      if (it.poder === 'hechizo') f *= 1.15;
      f *= BA()?.fVenta() || 1;
      if (it.poder === 'maldito' && it.poderSabido && (tiene(c, 'coleccionista') || leGusta(c, { tipo: 'meteorito' }))) f *= 1.9;
      lim = P * f * (1 + 0.011 * car) * (1 + 0.02 * c.rel) * (S.rep > 35 ? 1.03 : 1) / m;
      precio = lim * entre(0.50, 0.68) * (tiene(c, 'codicioso') ? 0.85 : 1);
    } else {
      let f = R.compra;
      if (tiene(c, 'codicioso')) f *= 1.25;
      if (tiene(c, 'desesperado')) f *= 0.72;
      if (tiene(c, 'coleccionista')) P *= 1.2;
      if (it.hallazgo) P *= R.hallazgo;                      // no sabe lo que trae
      if (modo === 'empeno') f *= 0.42;
      lim = P * f * m * (1 - 0.011 * car) * (1 - 0.025 * c.rel) * (repetido ? 0.95 : 1) * (1 - 0.14 * mag('rebozollorona'));
      precio = P * entre(0.95, 1.2) * (tiene(c, 'codicioso') ? 1.12 : 1) * (tiene(c, 'desesperado') ? 0.85 : 1) * (modo === 'empeno' ? 0.5 : 1);
      if (it.robado) { lim *= 0.5; precio *= 0.55; }
      if (it.falso) precio *= 0.88;
      precio = Math.max(precio, lim * 1.18);
    }
    let pac = (100 + car * 4 + c.rel * 8) * 1.1 * (1 + 0.25 * mag('olla')) * (malo('rebozollorona') ? 0.72 : 1) * (BA()?.fPac() || 1);
    if (tiene(c, 'impaciente')) pac *= 0.62;
    if (tiene(c, 'platicador')) pac *= 1.35;
    if (c.recuerdo === 'insulto' || c.recuerdo === 'falso') pac *= 0.8;
    precio = redondear(precio);
    if (modo === 'venta') lim = Math.max(lim, precio); else lim = Math.min(lim, precio);
    const espejo = !!mag('espejo') && !S.hoy.espejo; if (espejo) S.hoy.espejo = true;   // el espejo solo habla una vez al día
    return { modo, lim, precio, espejo, inicial: precio, pac, pac0: pac, ronda: 0, ultima: false, estado: 'abierto', tuya: null };
  }

  /** Tu oferta x contra el límite secreto del cliente. */
  function ofertar(x) {
    const v = S.hoy.visita, n = v.neg, c = cliente(v.cliente), venta = n.modo === 'venta';
    x = Math.round(x);
    n.ronda++; n.tuya = x;
    const cubre = venta ? x <= n.precio : x >= n.precio;
    if (cubre) return cerrar(x);
    const dentro = venta ? x <= n.lim : x >= n.lim;
    const g = venta ? (x - n.lim) / n.lim : (n.lim - x) / n.lim;       // qué tan fuera de rango
    const dist = Math.abs(n.precio - x) / Math.max(n.precio, x);

    if (n.ultima) {
      if (dentro && prob(0.65)) return cerrar(x);
      return irse(g > 0.3);
    }
    if (dentro) {
      const q = 1 - Math.abs(n.precio - x) / Math.max(1, Math.abs(n.precio - n.lim));  // 1 = casi su precio
      const p = 0.30 + 0.65 * q + (n.pac < 40 ? 0.25 : 0) + (tiene(c, 'desesperado') ? 0.2 : 0) + n.ronda * 0.06 - (tiene(c, 'codicioso') ? 0.15 : 0);
      if (dist < 0.03 || prob(p)) return cerrar(x);
    }
    // se le acaba la paciencia
    const mult = (tiene(c, 'impaciente') ? 1.5 : 1) * (tiene(c, 'platicador') ? 0.65 : 1) * (1 - 0.045 * hab('carisma'));
    const fuera = Math.max(0, g);
    const insulto = fuera > (venta ? 0.9 : 0.55);
    n.pac -= (9 + fuera * 75 + (insulto ? 28 : 0)) * mult;
    // contraoferta
    let paso = dentro ? entre(0.35, 0.6) : entre(0.22, 0.45) * Math.max(0.15, 1 - fuera);
    if (tiene(c, 'codicioso')) paso *= 0.55;
    if (tiene(c, 'desesperado')) paso *= 1.3;
    paso *= 1 + 0.3 * mag('tambor');
    const meta = dentro ? x : n.lim;
    let nuevo = redondear(n.precio + (meta - n.precio) * Math.min(0.9, paso));
    nuevo = venta ? Math.min(Math.max(nuevo, n.precio), Math.max(n.precio, Math.floor(n.lim))) : Math.max(Math.min(nuevo, n.precio), Math.min(n.precio, Math.ceil(n.lim)));
    if (n.pac <= 0) {
      if (insulto || fuera > 0.45) return irse(true);
      n.precio = nuevo; n.ultima = true; n.pac = Math.max(n.pac, 4);
      return { res: 'ultima', precio: n.precio, insulto };
    }
    n.precio = nuevo;
    if (venta ? x <= n.precio : x >= n.precio) return cerrar(x);
    return { res: 'contra', precio: n.precio, insulto, cerca: dentro || fuera < 0.12 };
  }
  const aceptar = () => cerrar(S.hoy.visita.neg.precio);

  function irse(molesto) {
    const v = S.hoy.visita, c = cliente(v.cliente);
    v.neg.estado = 'roto';
    if (molesto) relacion(c, -1, 'insulto');
    return { res: 'seva', molesto };
  }
  function rechazar() {
    const v = S.hoy.visita; v.neg.estado = 'roto';
    return { res: 'rechazo' };
  }

  function cerrar(precio) {
    const v = S.hoy.visita, n = v.neg, c = cliente(v.cliente), it = n.modo === 'venta' ? buscar(v.item.id) : v.item;
    precio = Math.round(precio);
    if (n.modo !== 'venta') {
      if (precio > S.efectivo) return { res: 'sinfondos' };
      if (espacio() <= 0) return { res: 'sinespacio' };
    }
    n.estado = 'trato'; n.precio = precio; S.hoy.tratos = (S.hoy.tratos || 0) + 1;
    const h = S.hoy.cuenta;
    const contento = n.pac / n.pac0 > 0.55;
    const r = { res: 'acepta', precio, item: it, modo: n.modo, margen: Math.abs(n.lim - precio) };
    if (n.modo === 'compra') {
      S.efectivo -= precio; h.compras += precio; S.stats.compras++;
      it.costo = precio; it.dia = S.dia; S.inv.push(it); catalogar(it);
      if (it.magia) guardarMagia(it);
      if (!it.falso && precio < valorReal(it) * 0.5) { S.stats.gangas++; r.ganga = true; }
      if (it.hallazgo && !it.falso) { S.enc.f.hallazgo = true; r.hallazgo = true; }
      relacion(c, contento ? 1 : 0, contento ? 'bien' : c.recuerdo);
    } else if (n.modo === 'empeno') {
      S.efectivo -= precio; h.compras += precio;
      it.costo = precio; it.dia = S.dia;
      it.empeno = { cliente: c.id, monto: precio, pago: redondear(precio * (1 + interes())), vence: S.dia + entero(4, 9), vuelve: prob(0.66 + c.rel * 0.05) };
      S.inv.push(it); catalogar(it);
      relacion(c, contento ? 1 : 0, contento ? 'bien' : c.recuerdo);
    } else {
      S.efectivo += precio; h.ventas += precio; r.ganancia = anotaVenta(it, precio); r.costo = it.costo;
      quitar(it.id);
      const justo = precio / (valorReal(it) * modaDe(D.TIPO[it.tipo].cat));
      if (it.falso || it.historiaFalsa) {
        const p = (tiene(c, 'competente') ? 0.75 : 0.38) * (it.falso ? 1 : 0.6);
        if (it.falsoSabido || it.historiaFalsa) cambiarRep(-2);
        if (prob(p)) programar('reclamo', entero(2, 4), { cliente: c.id, precio, objeto: nombreObjeto(it), tipo: it.tipo });
      } else if (it.poder === 'maldito' && prob(0.35)) programar('reclamo', entero(2, 5), { cliente: c.id, precio, objeto: nombreObjeto(it), tipo: it.tipo, embrujo: true });
      else if (justo > 1.45 && prob(0.4)) relacion(c, -1, 'caro');
      else { relacion(c, contento ? 1 : 0, contento ? 'bien' : c.recuerdo); if (prob(0.5)) cambiarRep(1); }
    }
    return r;
  }

  /** Anota una venta, se haya hecho donde se haya hecho: mostrador, subasta, encargo o el viento. */
  function anotaVenta(it, precio) {
    const g = precio - it.costo; S.stats.ventas++; S.stats.ganancia += g; S.stats.mejorVenta = Math.max(S.stats.mejorVenta, precio);
    if (it.costo > 0 && precio >= it.costo * 2) S.enc.f.doble = true;
    if (it.costo > 0 && precio >= it.costo * 10) S.enc.f.x10 = true;
    if (S.hoy) S.hoy.cuenta.ganancia += g; return g;
  }
  function hipnotizar() {
    const e = empleado('hipnotista'), v = S.hoy.visita;
    if (!e || e.usos <= 0 || v?.tipo !== 'cliente') return false;
    e.usos--; S.enc.f.hipnosis = true;
    v.neg = abrirTrato(v.neg.modo, v.item, cliente(v.cliente), true);
    return true;
  }
  function consultarExperto() {
    const e = empleado('experto'), v = S.hoy.visita;
    if (!e || e.usos <= 0 || v?.tipo !== 'cliente') return null;
    e.usos--; v.item.afinado = true;
    if (!v.item.replica && prob(0.55 + e.est * 0.15)) {
      if (v.item.falso && !v.item.falsoSabido) { v.item.falsoSabido = true; S.stats.falsosVistos++; }
      else if (!v.item.falso) v.item.autentico = true;
    }
    return v.item;
  }

  /* ---------- el día ---------- */
  /** Corre la voz: gente de más por unos días. Si ya hay otra racha andando no se pisan: cada día vale la mejor. */
  function correVoz(n, dias) { const e = S.efectos; e.l = [...(e.l || []).filter(x => x.hasta >= S.dia), { n, hasta: S.dia + dias }]; }
  const vozCorrida = () => Math.max(0, S.efectos.clientesHasta >= S.dia ? S.efectos.clientes : 0, ...(S.efectos.l || []).filter(x => x.hasta >= S.dia).map(x => x.n));
  function programar(id, dias, datos = {}) { S.enc.pend.push({ id, dia: S.dia + dias, datos }); }

  function abrir() {
    const pub = S.emp.filter(e => e.tipo === 'publicista').reduce((a, e) => a + e.est, 0);
    let n = tienda().cli + Math.min(3, pub);
    if (prob(hab('suerte') * 0.06)) n++;
    if (S.inv.some(i => i.rareza >= 3 && !i.empeno) && prob(0.4)) n++;
    n += vozCorrida();
    n += Math.round(mag('joyel')) + Math.round(2 * mag('munecaisla')) + (BA()?.clientes() || 0);
    S.emp.forEach(e => { e.usos = e.est; });
    S.fase = 'clientes';
    S.hoy = { total: limitar(n, 1, 14), idx: 0, visita: null, encuentro: false, tratos: 0, cuenta: { compras: 0, ventas: 0, ganancia: 0, otros: 0 }, caras: [] };
    S.enc.pend.filter(p => p.dia <= S.dia).forEach(p => S.hoy.caras.push(globalThis.HISTORIA?.cara(p.id, p.datos)));   // quien ya quedó de venir hoy no llega también como cliente
  }

  /** ¿Ya pasó hoy por aquí? Nadie llega dos veces el mismo día. */
  const vino = cara => !!S.hoy && ((S.hoy.caras || []).includes(cara) || S.clientes.some(c => c.cara === cara && c.hoy === S.dia));
  function encuentro(id, datos = {}) { const q = globalThis.HISTORIA?.cara(id, datos); (S.hoy.caras ??= []).push(q); (S.hoy.pasaron ??= []).push(q); return (S.hoy.visita = { tipo: 'encuentro', id, datos }); }
  /** Prepara la siguiente visita, o null si ya se acabó el día. */
  function siguiente() {
    const h = S.hoy;
    // empeños que regresan hoy
    const emp = S.inv.find(i => i.empeno && i.empeno.vence <= S.dia && i.empeno.vuelve && i.empeno.avisado !== S.dia);
    if (emp) { emp.empeno.avisado = S.dia; const c = cliente(emp.empeno.cliente); if (c) c.hoy = S.dia;  return (h.visita = { tipo: 'rescate', item: emp, cliente: emp.empeno.cliente }); }
    // encuentros con consecuencias pendientes
    // una por turno, para que no lleguen todas juntas; de la historia, cuando mucho una al día
    const H = globalThis.HISTORIA, pi = h.sep === h.idx ? -1 : S.enc.pend.findIndex(p => p.dia <= S.dia && !(h.historia && H?.E[p.id]?.trama2) && !h.pasaron?.includes(H?.cara(p.id, p.datos)));
    if (pi >= 0) { const p = S.enc.pend.splice(pi, 1)[0]; h.sep = h.idx; if (H?.E[p.id]?.trama2) h.historia = true; return encuentro(p.id, p.datos); }
    if (H && !h.historia && h.idx >= 1 && h.sep !== h.idx) { h.historia = true; const id = H.trama(); if (id) { h.sep = h.idx; return encuentro(id); } }
    if (H && !h.encuentro && h.idx >= Math.min(3, h.total) && h.sep !== h.idx) { h.encuentro = true; const id = H.proximo(); if (id) { h.sep = h.idx; return encuentro(id); } }
    if (!h.pidio && h.idx >= 2 && h.sep !== h.idx && BA()?.tocaEncargo()) { h.pidio = true; const e = BA().nuevoEncargo(); if (e) return encuentro('encargo', { e }); }
    if (h.idx >= h.total) return (h.visita = null);
    h.idx++;
    const c = S.dia === 1 && h.idx === 1 ? Object.assign(persona('turista'), { visitas: 1, hoy: S.dia }) : llegaCliente();
    const vend = libres();
    const lleno = espacio() <= 0;
    const pv = vend.length ? (lleno ? 0.85 : Math.min(0.62, 0.26 + vend.length * 0.06)) : 0;
    let modo = prob(pv) ? 'venta' : prob(0.15) ? 'empeno' : 'compra';
    if (mag('sanantonio') && vend.length && !h.huboVenta && h.idx === h.total) modo = 'venta';
    if (S.dia === 1 && h.idx === 1) modo = 'compra';
    if (S.dia === 1 && h.idx === 2 && vend.length) modo = 'venta';
    let it;
    if (modo === 'venta') {
      h.huboVenta = true;
      it = pesado(vend, i => (1 + i.rareza * 0.4) * Math.pow(modaDe(D.TIPO[i.tipo].cat), 2) * (tiene(c, 'coleccionista') ? 1 + i.rareza : 1) * (leGusta(c, i) ? 2.6 : 1) * (i.magia ? 0.15 : 1));
      // un conocedor puede reconocer un falso en tu vitrina
      if (it.falso && tiene(c, 'competente') && prob(0.55)) {
        it.falsoSabido = true; cambiarRep(-3); relacion(c, -1, 'falso');
        return (h.visita = { tipo: 'cliente', cliente: c.id, item: it, neg: { modo, estado: 'roto', precio: 0, pac: 0, pac0: 100, ronda: 0 }, descubrio: true });
      }
    } else {
      const pR = 0.05 + (S.rep < -20 ? 0.12 : 0);
      const primero = S.dia === 1 && h.idx === 1;
      it = genObjeto(primero ? { tipo: 'camara', rareza: 1, seguro: true } : { ...(BA()?.busca() || racha()), robado: prob(pR) });
      if (!primero) { anotaRacha(it.rareza); if (modo === 'compra' && it.rareza >= 2 && !it.robado && !tiene(c, 'competente') && prob(R.pHallazgo[it.rareza] * (BA()?.bonos().hallazgo || 1))) it.hallazgo = true; }
      else { it.estado = 3; it.props = []; c.sabidos = [...c.rasgos]; c.recuerdo = null; }
      examinar(it);
    }
    h.visita = { tipo: 'cliente', cliente: c.id, item: it, neg: abrirTrato(modo, it, c) };
    return h.visita;
  }

  function cobrarEmpeno() {
    const v = S.hoy.visita, it = v.item, c = cliente(v.cliente);
    S.efectivo += it.empeno.pago; S.hoy.cuenta.ventas += it.empeno.pago; S.hoy.cuenta.ganancia += it.empeno.pago - it.empeno.monto;
    S.stats.empenosCobrados++;
    if (c) relacion(c, 1, 'bien');
    quitar(it.id);
    return it.empeno.pago;
  }

  function cerrarDia() {
    S.fase = 'cierre';
    const res = { ...S.hoy.cuenta, dia: S.dia, notas: [], factura: null, logros: [] };
    // ratas y rateros
    const noche = (t, tipo = 'mal') => res.notas.push({ t, tipo });
    if (S.dia >= 8 && !ventaja(5) && !empleado('guardia') && !BA()?.bonos().robo && prob(0.022)) {
      const op = libres();
      if (op.length) { const it = elegir(op); quitar(it.id); noche(`Entraron a robar y se llevaron: ${nombreObjeto(it)}. Un cadenero lo habría evitado.`); }
    }
    const antes = S.efectivo; embrujos(noche); res.otros += S.efectivo - antes;
    res.semana = BA()?.noche(noche);
    // la policía huele lo robado
    if (S.inv.some(i => i.robado && S.dia - i.dia >= 2) && !S.enc.pend.some(p => p.id === 'cateo') && prob(0.16)) programar('cateo', 1);
    if (S.dia % 7 === 0) res.factura = factura();
    S.historial.push(Math.round(patrimonio()));
    res.logros = revisarLogros();
    S.cierre = res;
    return res;
  }

  /** Lo que hacen de noche los objetos con poder. */
  function embrujos(noche) {
    const normales = () => libres().filter(i => !i.magia);
    if (malo('munecaisla')) { const l = normales().filter(i => i.estado > 0); if (l.length) { const x = elegir(l); x.estado--; noche(`La muñeca estuvo jugando y maltrató una pieza: ${nombreObjeto(x)}.`); } }
    if (diaSemana() === 6) {
      if (malo('violindiablo')) { const l = normales(); if (l.length) { const x = elegir(l); quitar(x.id); noche(`Se oyó un violín y nadie lo tocaba. Luzbel se cobró con: ${nombreObjeto(x)}.`); } }
      if (malo('flauta') && prob(0.3)) { const l = S.emp.filter(e => !e.viaje && !S.inv.some(i => i.trabajo?.emp === e.id)); if (l.length) { const e = elegir(l); S.emp = S.emp.filter(x => x !== e); noche(`${suj(e.nombre)} oyó la flauta de hueso y renunció por la ventana.`); } }
    }
    S.inv.filter(i => i.poder && !i.empeno && !i.trabajo).forEach(i => {
      if (!i.poderSabido && prob(0.35)) { i.poderSabido = true; const v = i.poder === 'suerte' ? Math.max(20, redondear(media() * 0.06)) : 0; S.efectivo += v; noche({ suerte: `Encontraste ${dinero(v)} tirados junto a una pieza que trae suerte: ${nombreObjeto(i)}.`, hechizo: `Una pieza hechizada cambió de repisa sin que nadie la tocara: ${nombreObjeto(i)}.`, maldito: `El gato le bufa a una pieza. Está maldita: ${nombreObjeto(i)}.` }[i.poder], i.poder === 'maldito' ? 'mal' : 'bien'); }
      else if (i.poder === 'maldito' && prob(0.16)) {
        const l = normales().filter(x => x !== i && x.estado > 0);
        if (l.length && prob(0.5)) { const x = elegir(l); x.estado--; noche(`Por culpa de una pieza maldita se cayó de la repisa: ${nombreObjeto(x)}.`); }
        else { const v = Math.min(S.efectivo, redondear(media() * 0.12)); S.efectivo -= v; if (v) noche(`Se fundió la luz, se tapó el baño y se perdieron ${dinero(v)}. Algo maldito hay en la bodega.`); }
      }
    });
  }
  /** Lo que amanece por gracia de los objetos con poder. */
  function milagros(aviso) {
    if (mag('guajolote') && S.dia - S.mag.huevo >= 5) { S.mag.huevo = S.dia; const v = redondear(media() * 0.6 * mag('guajolote')); S.efectivo += v; aviso(`El guajolote puso un huevo de oro. Lo cambiaste por ${dinero(v)}.`, 'bien'); }
    if (mag('monedanegra')) { const v = redondear(media() * 0.14 * mag('monedanegra')); S.efectivo += v; if (malo('monedanegra')) cambiarRep(-1); aviso(`Amanecieron ${dinero(v)} en la caja. ${malo('monedanegra') ? 'Huelen a azufre.' : 'Ya no huelen a nada.'}`, malo('monedanegra') ? '' : 'bien'); }
    if (mag('cempasuchil') && diaSemana() === 0) { const l = libres().filter(i => i.estado < 4).sort((a, b) => valorAparente(b) - valorAparente(a)); cambiarRep(3); if (l.length) { l[0].estado++; aviso(`El cempasúchil revivió una pieza: ${nombreObjeto(l[0])}.`, 'bien'); } }
  }

  function factura() {
    const g = dif().gastos;
    const renta = Math.round(tienda().renta * g);
    const sueldos = Math.round(S.emp.reduce((a, e) => a + e.sueldo, 0) * g * (1 - mag('flauta')));
    const pr = S.prestamos.filter(p => p.vence <= S.dia);
    const prestamos = pr.reduce((a, p) => a + p.debe, 0);
    return { renta, sueldos, prestamos, total: renta + sueldos + prestamos };
  }
  /** Paga la semana. Si no alcanza, primero cancela inversiones (regresan completas), luego remata inventario; si ni así, quiebra. */
  function pagarSemana() {
    const f = S.cierre.factura, rematados = []; let rescatado = 0;
    while (S.efectivo < f.total && S.inversiones.length) {
      const l = [...S.inversiones].sort((a, b) => a.monto - b.monto), i = l.find(x => x.monto >= f.total - S.efectivo) || l[l.length - 1];
      rescatado += i.monto; cancelarInversion(i.id);
    }
    if (S.efectivo < f.total) {
      const op = libres().sort((a, b) => valorReal(a) - valorReal(b));
      while (S.efectivo < f.total && op.length) {
        const it = op.shift(), v = Math.max(1, Math.round(valorReal(it) * 0.45));
        S.efectivo += v; quitar(it.id); rematados.push({ n: nombreObjeto(it), v });
      }
      if (S.efectivo < f.total) { S.final = { tipo: 'quiebra', dia: S.dia }; return { ok: false, rematados, rescatado }; }
    }
    S.efectivo -= f.total;
    S.prestamos = S.prestamos.filter(p => p.vence > S.dia);
    S.stats.semanas++;
    S.cierre.factura.pagada = true;
    return { ok: true, rematados, rescatado };
  }

  function terminarDia() {
    if (S.final) return S.final;
    if (!S.infinito && S.dia >= R.ultimoDia) { S.fase = 'mictlan'; return { tipo: 'mictlan' }; }   // se venció el pagaré
    S.dia++;
    manana();
    return null;
  }
  function seguirInfinito() { S.infinito = true; S.final = null; S.dia++; manana(); }

  function manana() {
    S.fase = 'manana'; S.hoy = null; S.cierre = null; S.habHoy = false; S.avisos = [];
    const aviso = (t, tipo = '') => S.avisos.push({ t, tipo });
    // trabajos terminados
    S.inv.forEach(it => {
      if (it.trabajo && it.trabajo.fin <= S.dia) {
        const w = it.trabajo.que; it.trabajo = null;
        if (w === 'restaurar') { it.estado = 4; aviso(`Quedó impecable: ${nombreObjeto(it)}.`, 'bien'); }
        if (w === 'peritar') {
          it.valorSabido = true; it.autentico = !it.falso; if (it.falso) it.falsoSabido = true; if (it.robado) it.robadoSabido = true;
          aviso(it.falso ? `El perito confirmó que es pirata: ${nombreObjeto(it)}.` : `Peritaje listo: ${nombreObjeto(it)}. Vale ${dinero(valorReal(it))}.`, it.falso ? 'mal' : 'bien');
        }
        if (w === 'falsificar') {
          const k = it.props.some(p => p.k === 'dueno') ? 'suceso' : 'dueno';
          it.props.push({ k, t: elegir(k === 'dueno' ? D.DUENOS : D.SUCESOS) }); it.historiaFalsa = true;
          aviso(`La historia inventada ya parece verdad: ${nombreObjeto(it)}.`, 'bien');
        }
      }
      if (it.empeno && it.empeno.vence < S.dia) {
        it.empeno = null; aviso(`Nadie volvió por el empeño y te lo quedas: ${nombreObjeto(it)}.`, 'bien');
      }
    });
    milagros(aviso);
    // expediciones
    S.emp.forEach(e => {
      if (e.viaje && e.viaje.fin <= S.dia) {
        const ok = prob(0.45 + e.est * 0.13);
        const esc = e.viaje.esc; e.viaje = null;
        if (ok && espacio() > 0) {
          const it = genObjeto({ rarMin: 2, esc, pFalso: 0.04 }); it.autentico = !it.falso; S.inv.push(it); catalogar(it);
          aviso(`${suj(e.nombre)} volvió de viaje con: ${nombreObjeto(it)}.`, 'bien');
        } else aviso(ok ? `${suj(e.nombre)} encontró algo, pero no había espacio en la bodega.` : `${suj(e.nombre)} volvió con las manos vacías y buen bronceado.`, 'mal');
      }
    });
    // inversiones
    S.inversiones = S.inversiones.filter(i => {
      if (i.vence > S.dia) return true;
      const [a, b] = D.INVERSIONES[i.riesgo].r, r = entre(a, b), v = Math.round(i.monto * (1 + r));
      S.efectivo += v; aviso(`Tu inversión de ${dinero(i.monto)} regresó como ${dinero(v)}.`, r >= 0 ? 'bien' : 'mal');
      return false;
    });
    // mercado y periódico
    S.moda = S.moda.filter(m => m.hasta >= S.dia);
    if (S.dia > 1 && S.moda.length < 2 && prob(0.5)) {
      const n = sinRepetir(D.NOTICIAS, 'titulares', 13, n => !S.moda.some(m => m.cat === n[2]));
      S.moda.push({ cat: n[2], mult: n[3], hasta: S.dia + n[4] - 1 });
      S.noticia = { t: n[0], b: n[1], cat: n[2], mult: n[3], dias: n[4] };
    } else {
      const f = S.dia === 1 ? ['Reabre la casa de empeños de Don Anselmo Colmillo', 'La familia promete tener el mismo colmillo. El barrio ya hizo apuestas.', 'abuela', 'feliz'] : sinRepetir(D.RELLENO, 'notas', 10);
      S.noticia = { t: f[0], b: f[1] };
    }
    S.noticia.chica = sinRepetir(D.RELLENO, 'notas', 10);
    globalThis.HISTORIA?.amanece(aviso); BA()?.amanece(aviso);
    // contratación: gente nueva cada lunes
    if (diaSemana() === 0 || !S.candidatos.length) { S.candidatos = []; for (let i = 0; i < 4; i++) { const c = candidato(); if (c) S.candidatos.push(c); } }
    // subastas
    S.subasta = null;
    if (S.dia >= 4) {
      if (diaSemana() === 5) S.subasta = { tipo: 'venta', hecha: false };
      else if (prob(ventaja(6) ? 0.5 : 0.32)) S.subasta = nuevaSubasta('normal');
      else if (prob(0.2)) S.subasta = nuevaSubasta('almacen');
    }
    const fac = 7 - diaSemana();
    if (fac === 1) aviso(`Hoy se paga la semana: ${dinero(factura().total)}.`, S.efectivo < factura().total ? 'mal' : '');
  }

  /* ---------- habilidades y personal ---------- */
  const costoHab = k => S.hab[k] >= R.maxHab ? null : redondear(110 * Math.pow(2.3, S.hab[k]));
  function subirHab(k) {
    const c = costoHab(k);
    if (S.habHoy || c == null || S.efectivo < c) return false;
    S.efectivo -= c; S.hab[k]++; S.habHoy = true; return true;
  }
  function candidato() {
    const z = S.tienda, quien = t => GE.CHAMBA[t].filter(id => !ocupado(id));
    const tipos = Object.keys(D.EMPLEADOS).filter(t => quien(t).length && !S.candidatos.some(c => c.tipo === t));
    if (!tipos.length) return null;
    const tipo = elegir(tipos), cara = elegir(quien(tipo)), p = GE.P[cara], rel = S.clientes.find(c => c.cara === cara)?.rel || 0;
    const est = pesado([1, 2, 3], e => e === 1 ? 10 : e === 2 ? (z >= 2 ? 7 : 1) : (z >= 4 ? 5 : 0.15));
    return { id: S.sig++, tipo, est, nombre: p.n, g: p.g, cara, variante: 0, sueldo: redondear(D.SUELDOS[est] * entre(0.85, 1.2) * (1 - 0.05 * rel)), usos: est, viaje: null };
  }
  function contratar(id) {
    const c = S.candidatos.find(x => x.id === id);
    if (!c || S.emp.length >= tienda().emp) return false;
    S.candidatos = S.candidatos.filter(x => x !== c); S.emp.push(c); return true;
  }
  function despedir(id) {
    const e = S.emp.find(x => x.id === id);
    if (!e || e.viaje || S.inv.some(i => i.trabajo?.emp === id)) return false;
    S.emp = S.emp.filter(x => x !== e); relacion(persona(e.cara), -1); return true;
  }
  const libreDe = tipo => S.emp.filter(e => e.tipo === tipo && !e.viaje && !S.inv.some(i => i.trabajo?.emp === e.id)).sort((a, b) => b.est - a.est)[0] || null;
  const DIAS_TRABAJO = [0, 3, 2, 1];
  function trabajo(que, itemId) {
    const quien = { restaurar: 'restaurador', peritar: 'experto', falsificar: 'falsificador' }[que];
    const e = libreDe(quien), it = buscar(itemId);
    if (!e || !it || it.trabajo || it.empeno) return { ok: false, por: e ? 'ocupado' : 'nadie' };
    if (que === 'restaurar' && it.estado === 4) return { ok: false, por: 'impecable' };
    if (que === 'peritar' && it.valorSabido) return { ok: false, por: 'sabido' };
    if (que === 'falsificar' && (it.magia || it.props.length >= 2 || it.historiaFalsa || it.replica)) return { ok: false, por: 'lleno' };
    const costo = costoTrabajo(que, it);
    if (S.efectivo < costo) return { ok: false, por: 'fondos' };
    S.efectivo -= costo;
    it.trabajo = { que, emp: e.id, fin: S.dia + (mag('flauta') ? 1 : Math.max(1, DIAS_TRABAJO[e.est] - (que === 'restaurar' && ventaja(2) ? 1 : 0))) };
    if (que === 'falsificar') cambiarRep(-2);
    return { ok: true, fin: it.trabajo.fin };
  }
  const costoTrabajo = (que, it) => redondear(valorAparente(it) * { restaurar: ventaja(2) ? 0.025 : 0.05, peritar: 0.01, falsificar: 0.04 }[que]);
  const costoViaje = () => redondear(Math.sqrt(tienda().banda[0] * tienda().banda[1]) * 0.9);
  function mandarViaje(id) {
    const e = S.emp.find(x => x.id === id), c = costoViaje();
    if (!e || e.viaje || S.efectivo < c) return false;
    S.efectivo -= c; e.viaje = { fin: S.dia + entero(3, 6), esc: ESC[S.tienda] }; return true;
  }
  function hacerReplica(id) {
    const it = buscar(id); if (!it || !it.falso || !it.falsoSabido) return false;
    it.falso = false; it.replica = true; it.autentico = false; S.enc.f.replica = true; return true;
  }
  function reportarFalso(id) {
    const it = buscar(id); if (!it || !it.falso || !it.falsoSabido) return false;
    quitar(id); cambiarRep(5); return true;
  }
  function entregarRobado(id) {
    const it = buscar(id); if (!it || !it.robado) return false;
    quitar(id); cambiarRep(8); return true;
  }

  /* ---------- banco, mudanza, lujos ---------- */
  const deuda = () => S.prestamos.reduce((a, p) => a + p.debe, 0);
  const topePrestamo = () => Math.max(0, D.TOPE_PRESTAMO[fama().i] - S.prestamos.reduce((a, p) => a + p.monto, 0));
  function pedirPrestamo(m) {
    m = Math.round(m);
    if (S.inversiones.length || S.prestamos.length >= 5 || m <= 0 || m > topePrestamo()) return false;
    S.prestamos.push({ id: S.sig++, monto: m, debe: Math.round(m * (1 + R.interes)), vence: (semana() + R.semanasPrestamo - 1) * 7 });
    S.efectivo += m; return true;
  }
  function liquidarPrestamo(id) {
    const p = S.prestamos.find(x => x.id === id); if (!p || S.efectivo < p.debe) return false;
    S.efectivo -= p.debe; S.prestamos = S.prestamos.filter(x => x !== p); return true;
  }
  function invertir(m, riesgo) {
    m = Math.round(m);
    if (S.prestamos.length || S.inversiones.length >= 5 || m <= 0 || m > S.efectivo) return false;
    S.efectivo -= m; S.inversiones.push({ id: S.sig++, monto: m, riesgo, vence: S.dia + R.semanasInversion * 7 }); return true;
  }
  function cancelarInversion(id) {
    const i = S.inversiones.find(x => x.id === id); if (!i) return false;
    S.efectivo += i.monto; S.inversiones = S.inversiones.filter(x => x !== i); return true;
  }
  const costoMudanza = i => D.TIENDAS[i].costo - Math.round(tienda().costo * R.recuperaTienda);
  function puedeMudar(i) {
    if (i === S.tienda) return 'aqui';
    if (S.efectivo < costoMudanza(i)) return 'fondos';
    if (S.inv.length > D.TIENDAS[i].inv) return 'espacio';
    if (S.emp.length > D.TIENDAS[i].emp) return 'personal';
    return 'ok';
  }
  function mudar(i) {
    if (puedeMudar(i) !== 'ok') return false;
    S.efectivo -= costoMudanza(i); S.tienda = i; S.diaMudanza = S.dia;
    const cap = Math.floor(i / 2) + 1; while (S.hist.cap < cap) { S.hist.cap++; if (!S.infinito) S.hist.cola.push('cap' + S.hist.cap); }   // cada zona nueva abre un capítulo; si te brincas una, se cuentan los dos
    return true;
  }
  function comprarLujo(id) {
    const l = D.LUJOS.find(x => x.id === id); if (!l || S.lujos.includes(id) || S.efectivo < l.costo) return false;
    S.efectivo -= l.costo; S.lujos.push(id); return true;
  }
  function patrimonio() {
    return S.efectivo + S.inv.reduce((a, i) => a + (i.empeno ? i.empeno.monto : valorReal(i)), 0)
      + tienda().costo * R.recuperaTienda + S.lujos.reduce((a, id) => a + D.LUJOS.find(l => l.id === id).costo, 0)
      + S.inversiones.reduce((a, i) => a + i.monto, 0) + (S.reliquia === 'guardada' ? 3000000 : 0) + (BA()?.vale() || 0) - deuda();
  }

  /* ---------- subastas ---------- */
  function nuevaSubasta(tipo) {
    const n = tipo === 'almacen' ? entero(3, 5) : 1;
    const items = Array.from({ length: n }, () => genObjeto(tipo === 'normal' ? { rarMin: 1, pFalso: 0.05 } : { pFalso: 0.18 }));
    items.forEach(i => { i.lote = true; });
    const V = items.reduce((a, i) => a + valorAparente(i), 0);
    const quienes = GE.PUJAN.filter(id => !ocupado(id)).sort(() => azar() - 0.5).slice(0, 3);
    const rivales = quienes.map(cara => ({ nombre: GE.P[cara].n, cara, max: V * entre(0.38, 0.88) }));
    return { tipo, items, rivales, precio: redondear(V * entre(0.16, 0.26)), lider: null, silencio: 0, estado: 'abierta', hecha: false };
  }
  const incremento = () => redondear(Math.max(5, S.subasta.precio * 0.08));
  function pujar(factor = 1) {
    const u = S.subasta, p = redondear(u.precio + incremento() * factor);
    if (u.estado !== 'abierta' || u.lider === 'tu' || p > S.efectivo) return false;
    u.precio = p; u.lider = 'tu'; u.silencio = 0; return true;
  }
  /** Un latido de la subasta: puja un rival o se cuenta un silencio. */
  function latido() {
    const u = S.subasta;
    if (u.estado !== 'abierta') return { ev: 'fin' };
    const p = redondear(u.precio + incremento());
    const ops = u.rivales.filter(r => r.nombre !== u.lider && r.max >= p);
    if (ops.length && prob(0.72)) { const r = elegir(ops); u.precio = p; u.lider = r.nombre; u.silencio = 0; return { ev: 'puja', quien: r.nombre }; }
    u.silencio++;
    if (u.silencio >= 3) return { ev: 'vendido', ...cerrarSubasta() };
    return { ev: 'silencio', n: u.silencio };
  }
  function cerrarSubasta() {
    const u = S.subasta; u.estado = 'cerrada'; u.hecha = true;
    if (u.lider === 'tu' && u.precio > S.efectivo) u.lider = null;   // te gastaste lo que ofreciste: se queda sin vender
    if (u.lider !== 'tu') return { gano: false, lider: u.lider };
    S.efectivo -= u.precio; S.stats.subastas++;
    const V = u.items.reduce((a, i) => a + valorAparente(i), 0), perdidos = [];
    u.items.forEach(i => {
      i.costo = Math.round(u.precio * valorAparente(i) / V); i.dia = S.dia;
      if (espacio() > 0) { examinar(i); S.inv.push(i); catalogar(i); } else { const v = Math.round(valorReal(i) * 0.4); S.efectivo += v; perdidos.push({ n: nombreObjeto(i), v }); }
    });
    return { gano: true, precio: u.precio, perdidos };
  }
  const comision = () => ventaja(6) ? 0 : R.comisionSubasta;
  function subastarVenta(ids) {
    const out = ids.map(buscar).filter(i => i && !i.empeno && !i.trabajo).slice(0, 3).map(it => {
      const V = valorAparente(it) * modaDe(D.TIPO[it.tipo].cat);
      const bruto = redondear(V * limitar(0.92 + gauss() * 0.24, 0.5, 1.6)), neto = Math.round(bruto * (1 - comision()));
      quitar(it.id); S.efectivo += neto; const ganancia = anotaVenta(it, neto);
      if (it.falso) cambiarRep(it.falsoSabido ? -6 : -3);
      return { item: it, bruto, neto, ganancia };
    });
    if (out.length) S.subasta.hecha = true; return out;
  }

  /* ---------- logros ---------- */
  function revisarLogros() {
    const nuevos = [], x = S.stats, f = S.enc.f;
    const dar = (id, c) => { if (c && !S.logros[id]) { S.logros[id] = S.dia; nuevos.push(id); } };
    const rarMax = Math.max(-1, ...S.inv.filter(i => !i.falso).map(i => i.rareza));
    dar('primera_venta', x.ventas >= 1); dar('ganga', x.gangas >= 1); dar('ganga5', x.gangas >= 25);
    dar('doble', f.doble); dar('x10', f.x10); dar('semana', x.semanas >= 1); dar('mes', S.dia >= 28);
    dar('ventas50', x.ventas >= 50); dar('ventas200', x.ventas >= 200);
    dar('epico', rarMax >= 3); dar('legendario', rarMax >= 4); dar('mitico', rarMax >= 5);
    dar('falso', x.falsosVistos >= 10); dar('replica', f.replica); dar('empeno', x.empenosCobrados >= 5); dar('hipnosis', f.hipnosis);
    dar('equipo', S.emp.length >= 4); dar('subasta', x.subastas >= 1);
    dar('industrial', S.tienda >= 2); dar('artistico', S.tienda >= 4); dar('torre', S.tienda >= 6);
    dar('respetable', S.rep >= 65); dar('criminal', S.rep < -60);
    dar('millon', patrimonio() >= 1e6); dar('catalogo', Object.keys(S.catalogo).length >= D.TIPOS.length);
    dar('amigo', S.clientes.some(c => c.rel >= 3)); dar('reliquia', S.fragmentos.length >= 4);
    const mg = S.inv.filter(i => i.magia).length, gente = conocidos().filter(c => c.visitas).length;
    dar('hallazgo', f.hallazgo); dar('poder', mg >= 1); dar('poder5', mg >= 5); dar('limpia', f.limpia);
    dar('favor', S.hist.favores.length >= 1); dar('favor7', S.hist.favores.length >= 7);
    dar('gente40', gente >= 40); dar('gente', gente >= GE.CLIENTELA.length - 1);
    if (patrimonio() >= R.meta) dar('fortuna', true);
    const b = S.bar, n = BA().devueltas(), sl = BA().llenas();
    dar('boleta', n >= 1); dar('boletas7', n >= 7); dar('apagon', f.verdad); dar('encargo10', b.enc.ok >= 10); dar('sala', sl >= 1); dar('salas8', sl >= BA().SALAS.length);
    dar('estilo', !!BA().completo()); dar('banqueta', b.riv.g >= 5); dar('socios', f.aliada); dar('volado10', b.vol.g >= 10); dar('loteria3', b.lot.g >= 3); dar('fiestas8', b.fies >= 8);
    return nuevos;
  }

  /* ---------- formato ---------- */
  const fmt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
  const dinero = v => (v < 0 ? '−$' : '$') + fmt.format(Math.abs(Math.round(v)));
  function corto(v) {
    const a = Math.abs(v), s = v < 0 ? '−$' : '$';
    if (a >= 999500) return s + (a / 1e6).toFixed(a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2).replace(/\.0+$/, '') + '\u00a0M';   // espacio que no se parte: la cifra no queda en dos renglones
    if (a >= 1e5) return s + fmt.format(Math.round(a / 1e3)) + '\u00a0mil';
    return s + fmt.format(Math.round(a));
  }

  return {
    nueva, cargar, estado, azar, entre, entero, prob, elegir, redondear, limitar, dinero, corto,
    de, al, suj, junta, tienda, semana, diaSemana, hab, bono, fama, reputacion, cambiarRep, empleado, libreDe,
    genObjeto, objetoMagico, falta, mag, malo, maldito, limpiar, costoLimpia, ventaja, media, interes, comision, persona, conocidos, leGusta, abrirTrato, nombreObjeto, valorReal, valorAparente, estimar, modaDe, buscar, libres, quitar, espacio, catalogar, ESC,
    tiposDeAqui, cliente, relacion, cerrar, ofertar, aceptar, rechazar, hipnotizar, consultarExperto,
    correVoz, vozCorrida, vino, anotaVenta, programar, abrir, siguiente, cobrarEmpeno, cerrarDia, factura, pagarSemana, terminarDia, seguirInfinito,
    costoHab, subirHab, contratar, despedir, trabajo, costoTrabajo, costoViaje, mandarViaje, hacerReplica, reportarFalso, entregarRobado,
    deuda, topePrestamo, pedirPrestamo, liquidarPrestamo, invertir, cancelarInversion, costoMudanza, puedeMudar, mudar, comprarLujo, patrimonio,
    pujar, latido, incremento, subastarVenta, revisarLogros,
  };
})();
