/* Con Colmillo: lo que pasa alrededor del mostrador. Fechas del año, encargos, la vitrina del abuelo, la decoración,
   el local de enfrente, los volados y la lotería. Igual que motor.js, no toca la pantalla: se puede simular en Node. */
globalThis.BARRIO = (() => {
  const M = globalThis.MOTOR, D = globalThis.DATOS, GE = globalThis.GENTE;
  const S = () => M.estado(), B = () => M.estado().bar, $ = v => M.dinero(v);
  const minus = t => t[0].toLowerCase() + t.slice(1), mayus = t => t[0].toUpperCase() + t.slice(1);
  const suma = a => a.reduce((x, y) => x + y, 0);

  /** Todo lo que se agregó en la versión 3. */
  const nuevo = () => ({
    abre: {},                                                                  // qué partes ya se estrenaron: id → día
    enc: { l: [], ok: 0, mal: 0, ult: 0 },                                     // encargos
    vit: {},                                                                   // vitrina: sala → piezas entregadas
    deco: { tengo: [], usa: { letrero: '', techo: '', mostrador: '', luz: '' } },
    riv: { desde: 0, calle: 50, yo: 0, ella: 0, sem: 0, g: 0, p: 0, rel: 0, jug: '', resp: -1, ritmo: 0.92, efe: 0, cli: 0, ap: [], hist: [], usadas: [] },
    vol: { n: 0, g: 0 }, lot: { n: 0, g: 0, ult: 0, j: null, reto: '' },
    pis: ['apagon'], bol: {}, paso: 0, fies: 0, vistas: {}, tes: [],                                      // pistas de aquella noche, boletas, pasos del baile, qué pestañas ya vio
  });
  const abre = k => { if (!B().abre[k]) { B().abre[k] = S().dia; return true; } return false; };
  const hay = k => !!B().abre[k];

  /* ===== fechas: el día 1 es lunes 19 de mayo; el 168, domingo 2 de noviembre ===== */
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const real = d => new Date(Date.UTC(2025, 4, 18 + d));
  const fecha = (d = S().dia) => { const f = real(d); return { d: f.getUTCDate(), mes: MES[f.getUTCMonth()], k: `${f.getUTCMonth() + 1}-${f.getUTCDate()}` }; };
  const quincena = (d = S().dia) => real(d).getUTCDate() === 15 || real(d + 1).getUTCDate() === 1;
  /* n: nombre, d: qué pasa, cat y por: lo que sube tres días antes, cli: gente de más, esc: visita del día, baile: avanza lo de Doña Chelo */
  const FECHAS = {
    '5-23': { n: 'Día del Estudiante', d: 'Los chavos traen su domingo completo.', cat: 'retro', por: 1.25 },
    '6-13': { n: 'San Antonio', d: 'Todas las solteras, y dos que tres casadas, andan buscando anillo.', cat: 'joyas', por: 1.35, baile: 1 },
    '6-15': { n: 'Día del Padre', d: 'Se acabaron las corbatas: todos quieren algo de deporte.', cat: 'deporte', por: 1.35, esc: 'padre' },
    '6-19': { n: 'Día de la Mula', d: 'Se regalan mulitas de hoja de maíz y se dicen verdades.', cli: 1, esc: 'mula' },
    '6-24': { n: 'San Juan', d: 'El barrio amanece a cubetazos. Nadie está a salvo.', cat: 'arte', por: 1.25, baile: 1 },
    '7-16': { n: 'La Virgen del Carmen', d: 'Mañanitas, escapularios y baile en la plaza.', cat: 'joyas', por: 1.25, baile: 1 },
    '7-21': { n: 'Lunes del Cerro', d: 'Bajan ocho regiones de Oaxaca y cuarenta camiones. Sube el arte.', cat: 'arte', por: 1.4, cli: 1, baile: 1 },
    '7-25': { n: 'La feria del barrio', d: 'Rueda de la fortuna, buñuelos y sonidero hasta que se caiga el poste.', cat: 'musica', por: 1.35, cli: 2, baile: 1 },
    '8-8': { n: 'Día del Gato', d: 'El Licenciado no trabaja hoy. Los otros días tampoco.', cat: 'rarezas', por: 1.3, esc: 'diagato' },
    '8-28': { n: 'Día del Abuelo', d: 'Lo viejito agarra precio.', cat: 'retro', por: 1.35, baile: 1, esc: 'diabuelo' },
    '9-1': { n: 'Regreso a clases', d: 'La lista de útiles ya pide hasta telescopio.', cat: 'rarezas', por: 1.3, esc: 'utiles' },
    '9-15': { n: 'La noche del Grito', d: 'Pozole, cuetes y un balcón que hay que llenar.', cat: 'historia', por: 1.4, cli: 2, baile: 1, esc: 'grito' },
    '9-16': { n: 'El desfile', d: 'Cerraron medio centro: hoy llega menos gente.', cli: -2 },
    '9-21': { n: 'Día del Luchador', d: 'Se pagan bien las máscaras y los golpes.', cat: 'deporte', por: 1.4, esc: 'lucha' },
    '10-28': { n: 'San Judas', d: 'Anda la peregrinación por todos lados. Hoy hay suerte para todos.', cli: 2, suerte: 3, baile: 1, esc: 'sanjudas' },
    '10-31': { n: 'Noche de brujas', d: 'Los niños piden calaverita y los adultos, prórroga.', cat: 'rarezas', por: 1.4, esc: 'calaverita' },
    '11-1': { n: 'Todos los Santos', d: 'Huele a copal. Hoy se pone el altar.', cat: 'arte', por: 1.4, esc: 'altar' },
    '11-2': { n: 'Día de Muertos', d: 'Hoy se vence el pagaré.', d2: 'Vienen a cenar los que ya se fueron. Que no falte café.', cli: 1 },
    '12-12': { n: 'Día de la Virgen', d: 'Cuetes desde las cuatro de la mañana.', cat: 'arte', por: 1.35, cli: 2 },
    '12-24': { n: 'Nochebuena', d: 'Todos compran a última hora.', cat: 'joyas', por: 1.4, cli: 3 },
    '1-6': { n: 'Día de Reyes', d: 'Los Reyes también regatean.', cat: 'rarezas', por: 1.4, cli: 2 },
    '2-2': { n: 'La Candelaria', d: 'Al que le salió el niño le tocan los tamales.', cli: 1 },
    '2-14': { n: 'Día del Amor', d: 'Compran el 13 y empeñan el 15.', cat: 'joyas', por: 1.4, cli: 1 },
    '4-30': { n: 'Día del Niño', d: 'Hoy manda el Pecas.', cat: 'rarezas', por: 1.35 },
    '5-10': { n: 'Día de las Madres', d: 'El día que no se puede fallar.', cat: 'joyas', por: 1.4, cli: 3 },
  };
  const hoyEs = (d = S().dia) => { const f = FECHAS[fecha(d).k]; return !f ? null : f.d2 && S().infinito ? { ...f, d: f.d2 } : f; };   // d2: lo que dice cuando ya no hay pagaré
  /** Las que vienen, para el calendario del diario. */
  const vienen = n => { const l = []; for (let d = S().dia; l.length < n && d < S().dia + 200; d++) { const f = hoyEs(d); if (f && (S().infinito || d <= D.REGLAS.ultimoDia)) l.push({ ...f, dia: d, falta: d - S().dia, f: fecha(d) }); } return l; };

  /* ===== la vitrina del abuelo: cada sala son cuatro piezas, y cada sala le devuelve un recuerdo ===== */
  const SALAS = [
    { id: 'cocina', n: 'La cocina', t: ['molcajete', 'plancha', 'radio', 'quinque'], b: { pac: 0.08 }, bt: 'Huele a café: la gente te aguanta 8 % más.' },
    { id: 'patio', n: 'El patio de los chamacos', t: ['trompo', 'carrito', 'oso', 'loteria'], b: { suerte: 1 }, bt: 'Suma 1 punto de suerte.' },
    { id: 'arena', n: 'Los domingos de lucha', t: ['mascara', 'guantes', 'botas', 'trofeo'], b: { robo: 1 }, bt: 'Nadie se mete contigo: ya no te roban de noche.' },
    { id: 'salon', n: 'El salón de baile', t: ['guitarra', 'violin', 'maracas', 'gramofono'], b: { cli: 0.3 }, bt: 'Hay música: 3 de cada 10 días llega alguien más.' },
    { id: 'oficio', n: 'El oficio', t: ['maquina', 'camara', 'telefono', 'coser'], b: { ojo: 1 }, bt: 'Suma 1 punto de ojo de buen cubero.' },
    { id: 'abajo', n: 'Lo que había antes', t: ['caracol', 'obsidiana', 'silbato', 'mapa'], b: { dios: 1 }, bt: 'Las visitas del más allá llegan más seguido.' },
    { id: 'viaje', n: 'El viaje que no hizo', t: ['tren', 'globo', 'telescopio', 'baul'], b: { hallazgo: 1.5 }, bt: 'Caen más hallazgos: 50 % más seguido.' },
    { id: 'nombre', n: 'Tu nombre', t: ['muneca', 'rebozo', 'milagro', 'relojbolsillo'], b: { venta: 0.04 }, bt: 'Tu apellido ya pesa: vendes 4 % más caro.', req: 3 },
  ];
  const sala = id => SALAS.find(x => x.id === id);
  const puestas = id => B().vit[id] || [];
  const llena = id => puestas(id).length >= 4;
  const llenas = () => SALAS.filter(x => llena(x.id)).length;
  const abierta = x => !x.req || llenas() >= x.req && !!(S().enc.f.verdad || S().infinito);   // el último cuarto habla de aquella noche: primero hay que saberla
  const deSala = t => SALAS.find(x => x.t.includes(t));
  const faltaTipo = t => { const x = deSala(t); return !!x && hay('vitrina') && abierta(x) && !puestas(x.id).some(p => p.t === t); };
  const faltan = () => SALAS.filter(abierta).flatMap(x => x.t.filter(t => !puestas(x.id).some(p => p.t === t)));
  /** Deja una pieza en la vitrina. Sigue contando en tu patrimonio, pero ya no se vende. */
  function poner(itemId) {
    const it = M.buscar(itemId), x = it && deSala(it.tipo);
    if (!it || !x || !faltaTipo(it.tipo) || it.empeno || it.trabajo || it.replica) return { ok: false, por: 'Ahora no se puede.' };
    if (it.falso) { if (!it.falsoSabido) { it.falsoSabido = true; S().stats.falsosVistos++; } return { ok: false, por: 'El gato la olió y estornudó: es pirata. Los recuerdos no aceptan copias.' }; }
    (B().vit[x.id] ??= []).push({ t: it.tipo, r: it.rareza, v: Math.round(M.creido(it)) }); M.quitar(it.id);
    const ya = llena(x.id); if (ya) M.programar('rec_' + x.id, 1);
    return { ok: true, sala: x, llena: ya };
  }

  /* ===== la decoración: cuatro lugares por cuatro estilos ===== */
  const ESTILOS = {
    fiesta:   { n: 'De feria', nivel: 0, bt: 'Completo: la clientela se inclina a tu favor.', c: '#e8177f' },
    cantina:  { n: 'De cantina', nivel: 1, bt: 'Completo: a todos se les suelta la lengua y conoces antes sus mañas.', c: '#14b8a8' },
    hacienda: { n: 'De hacienda', nivel: 4, bt: 'Completo: te traen piezas más raras.', c: '#2450c4' },
    noche:    { n: 'De otro mundo', nivel: 7, bt: 'Completo: los del más allá se sienten en su casa y vienen más.', c: '#8d4dff' },
  };
  const RANURAS = {
    letrero:   { n: 'Letrero', k: 1.4, v: [0.2, 0.3, 0.4, 0.5], ef: 'cli', d: v => `Llega uno más, ${Math.round(v * 10)} de cada 10 días` },
    techo:     { n: 'Techo', k: 1, v: [0.04, 0.06, 0.08, 0.1], ef: 'pac', d: v => `La gente te aguanta ${Math.round(v * 100)} % más` },
    mostrador: { n: 'Mostrador', k: 1.2, v: [0.02, 0.03, 0.04, 0.05], ef: 'venta', d: v => `Vendes ${Math.round(v * 100)} % más caro` },
    luz:       { n: 'Luz', k: 0.8, v: [1, 1, 2, 2], ef: 'suerte', d: v => `Suma ${v} ${v === 1 ? 'punto' : 'puntos'} de suerte` },
  };
  const COSTO = { fiesta: 380, cantina: 3600, hacienda: 62000, noche: 720000 };
  const PIEZAS = {
    fiesta: { letrero: ['Rótulo de barda', 'Letras gordas, sombra rosa y ni una falta de ortografía. Casi.'], techo: ['Papel picado', 'Se mueve solo, y no siempre hay aire.'], mostrador: ['Piñata de siete picos', 'Nadie le ha pegado. Todos lo han pensado.'], luz: ['Focos de feria', 'De colores, y dos que nunca prenden.'] },
    cantina: { letrero: ['Colmillo de neón', 'Zumba en do menor y se ve desde el metro.'], techo: ['Jarritos colgados', 'Si se caen todos, es temblor. Si se cae uno, es el gato.'], mostrador: ['Rockolita', 'Trae una sola canción, y es la que duele.'], luz: ['Luz de rockola', 'Turquesa de este lado, rosa del otro. Nadie se ve feo.'] },
    hacienda: { letrero: ['Talavera con tu apellido', 'Doce azulejos y once años de garantía.'], techo: ['Estrellas de hojalata', 'Pesan más que la conciencia y brillan mejor.'], mostrador: ['Árbol de la vida', 'Adán, Eva y un señor que nada más pasaba.'], luz: ['Tarde de patio', 'Son las cinco todo el día.'] },
    noche: { letrero: ['Obsidiana con hilo de oro', 'Si te ves muy guap[o|a] en ella, no eres tú.'], techo: ['Alebrijes de vigilia', 'De día son de papel. De noche, pregúntale al velador.'], mostrador: ['Altarcito de copal', 'El humo siempre se va hacia el que miente.'], luz: ['Luz de veladora', 'Tiembla cuando alguien está a punto de decir que sí.'] },
    todos: { letrero: ['La tabla vieja', '«Aquí pusimos todos.» Con siete firmas, y una es una pata.'] },
  };
  const idx = e => Object.keys(ESTILOS).indexOf(e);
  const valorDeco = (ran, est) => est === 'todos' ? 1 : est ? RANURAS[ran].v[idx(est)] : 0;
  const costoDeco = (ran, est) => M.redondear(COSTO[est] * RANURAS[ran].k);
  const tieneDeco = (ran, est) => B().deco.tengo.includes(`${est}-${ran}`);
  function decorar(ran, est) {
    const d = B().deco; if (!PIEZAS[est]?.[ran]) return false;
    if (!tieneDeco(ran, est)) {
      if (est === 'todos') return false;
      const c = costoDeco(ran, est); if (S().efectivo < c || S().tienda < ESTILOS[est].nivel) return false;
      S().efectivo -= c; d.tengo.push(`${est}-${ran}`);
    }
    d.usa[ran] = d.usa[ran] === est ? '' : est; return true;
  }
  /** Un estilo está completo cuando los cuatro lugares combinan. La tabla vieja combina con todo. */
  const completo = () => { const u = B().deco.usa, l = Object.values(u).filter(x => x !== 'todos'); return Object.values(u).every(Boolean) && new Set(l).size === 1 ? l[0] : ''; };

  /* ===== lo que suman la vitrina, la decoración, la calle y la fecha ===== */
  function bonos() {
    const r = { cli: 0, pac: 0, venta: 0, suerte: 0, ojo: 0, dios: 0, hallazgo: 1, robo: 0, raro: 1, lengua: 0 }, s = S();
    if (!s?.bar) return r;
    for (const x of SALAS) if (llena(x.id)) for (const [k, v] of Object.entries(x.b)) { if (k === 'hallazgo') r[k] *= v; else r[k] += v; }
    for (const [ran, est] of Object.entries(B().deco.usa)) if (est) r[RANURAS[ran].ef] += valorDeco(ran, est);
    const c = completo(); if (c === 'cantina') r.lengua = 0.25; if (c === 'hacienda') r.raro = 1.2; if (c === 'noche') r.dios += 1;
    const f = hoyEs(); if (f?.suerte) r.suerte += f.suerte;
    if (s.enc.f.suerteAjena) r.suerte += 3; if (s.enc.f.suerteDevuelta) r.suerte += 1;
    return r;
  }
  const calleCli = () => { const c = B().riv; return !c.desde || M.enReino() ? 0 : c.calle >= 72 ? 1 : c.calle <= 28 ? -1 : 0; };
  /** Gente de más o de menos hoy. La parte con decimales se vuelve probabilidad. */
  function clientes() {
    const b = bonos().cli, e = Math.floor(b), f = hoyEs();
    return e + (M.prob(b - e) ? 1 : 0) + calleCli() + (f?.cli || 0) + (quincena() ? 1 : 0) + (M.enReino() ? 0 : B().riv.cli || 0);
  }
  const fVenta = () => (1 + bonos().venta) * (S().bar && quincena() ? 1.08 : 1);
  const fPac = () => 1 + bonos().pac;

  /* ===== encargos: alguien te pide algo, tú lo consigues ===== */
  const PIDE = { musica: 'algo de música', retro: 'algo retro, de los de antes', joyas: 'una joya', historia: 'algo con historia', arte: 'algo de arte popular', deporte: 'algo de deporte', rarezas: 'una rareza' };
  const MOTIVOS = ['Es para mi suegra, que todo lo regresa', 'Perdí una apuesta', 'Es para tapar un hoyo de la pared', 'Quiero que mi compadre se muera de envidia', 'Se lo prometí a San Judas', 'Es la tarea de mi hijo. Se la dejaron hace un mes y hoy me avisó', 'Me lo recetó el doctor. Bueno, un señor de bata', 'Lo soñé tres noches seguidas', 'Es para pedir perdón. No pregunte',
    'Ya anduve presumiendo y todavía no tengo nada', 'Le rompí algo a mi mamá y no se ha dado cuenta', 'Es para una boda. No la mía, gracias a Dios', 'Voy a impresionar a alguien que ni sabe que existo', 'Mi psicóloga dice que me lo merezco', 'Es para el cumpleaños del jefe. Que no parezca caro, pero que se note', 'Es nada más por el gusto'];
  // motivos que a alguien no le quedan
  const NO_VA = { cura: /suegra|mi hijo|impresionar/, monja: /suegra|mi hijo|impresionar/, chamaco: /suegra|mi hijo|jefe/, quinceanera: /suegra|mi hijo|jefe/, novia: /suegra|mi hijo|boda/, maestra: /suegra|mi hijo|boda/, marifer: /suegra|mi hijo|boda|psicóloga/, relojero: /suegra|mi hijo|boda/, abuela: /suegra|mi hijo|mi mamá|jefe/, abuelo: /mi hijo|mi mamá|jefe/, viejito: /suegra|mi hijo|mi mamá|jefe/, llorona: /suegra|mi hijo|jefe|gracias a Dios/, chaneque: /suegra|mi hijo|jefe|gracias a Dios/, ajolote: /suegra|mi hijo|jefe|gracias a Dios/ };
  for (const dios of ['tlaloc', 'quetzalcoatl', 'ehecatl', 'huitzilopochtli', 'xochiquetzal']) NO_VA[dios] = /suegra|mi hijo|jefe|San Judas|gracias a Dios|doctor/;
  const cuidado = t => /^(tele(?= |$)|(?!tequila)\S+a(?= |$))/i.test(t) ? 'cuidada' : /^\S+as(?= |$)/i.test(t) ? 'cuidadas' : /^\S+(o|e|i)s(?= |$)/i.test(t) ? 'cuidados' : 'cuidado';
  const gen = e => e.tipo ? cuidado(D.TIPO[e.tipo].nombres[1]) : /^una /.test(PIDE[e.cat]) ? 'cuidada' : 'cuidado', lo = e => ({ cuidada: 'la', cuidadas: 'las', cuidados: 'los' })[gen(e)] || 'lo';
  const describe = e => `${e.tipo ? minus(D.TIPO[e.tipo].nombres[1]) : PIDE[e.cat]}${e.rar ? `, de ${D.RAREZAS[e.rar].n.toLowerCase()} para arriba` : ''}${e.est ? `, ${e.est === 4 ? 'de paquete' : 'bien ' + gen(e)}` : ''}`;
  const activos = () => B().enc.l;
  /** Prepara lo que alguien te va a pedir; todavía no es tuyo hasta que aceptas. */
  function nuevoEncargo() {
    const l = activos(), z = M.tienda().gente, aqui = c => M.enReino() ? GE.P[c.cara].z.includes(z) : /[0-3]/.test(GE.P[c.cara].z);   // en los reinos encarga la gente de allá
    const quien = M.conocidos().filter(c => c.visitas && c.rel >= -1 && aqui(c) && !l.some(e => e.cara === c.cara) && !S().emp.some(e => e.cara === c.cara) && !['mimo', 'momia'].includes(c.cara) && !M.vino(c.cara));
    if (!quien.length) return null;
    const c = M.elegir(quien), tipos = M.tiposDeAqui().filter(t => !l.some(e => e.tipo === t.id)); if (!tipos.length) return null;
    const gusto = GE.P[c.cara].gustos, exacto = M.prob(0.5), dif = M.prob(0.35) ? 1 : 0;
    const t = M.elegir(tipos.filter(x => gusto.includes(x.cat)).length && M.prob(0.7) ? tipos.filter(x => gusto.includes(x.cat)) : tipos);
    const e = { id: S().sig++, cara: c.cara, vence: S().dia + M.entero(7, 12), mot: M.elegir(MOTIVOS.filter(m => !NO_VA[c.cara]?.test(m))) };
    if (exacto) { e.tipo = t.id; e.k = 1.75; } else { e.cat = t.cat; e.k = 1.35; }
    if (dif) { if (!exacto && M.prob(0.6)) { e.rar = M.prob(0.7) ? 1 : 2; e.k += e.rar * 0.15; } else { e.est = M.prob(0.6) ? 3 : 4; e.k += 0.15; } }
    e.tope = M.redondear(M.media() * (exacto ? 3.2 : 2.6) * (1 + (e.rar || 0) * 0.5));
    return e;
  }
  const aceptar = e => { activos().push(e); B().enc.ult = S().dia; return e; };
  const cumple = (e, it) => !it.empeno && !it.trabajo && !it.magia && !(it.falso && it.falsoSabido) && !it.replica && !(it.robado && it.robadoSabido) && (e.tipo ? it.tipo === e.tipo : D.TIPO[it.tipo].cat === e.cat) && it.rareza >= (e.rar || 0) && it.estado >= (e.est || 0);
  const sirven = e => S().inv.filter(i => cumple(e, i));
  const pagoDe = (e, it) => M.redondear(Math.min(e.tope || 1e12, M.valorAparente(it) * Math.max(1, M.modaDe(D.TIPO[it.tipo].cat)) * e.k) * (e.ant ? 0.85 : 1));
  function entregar(encId, itemId) {
    const e = activos().find(x => x.id === encId), it = M.buscar(itemId); if (!e || !it || !cumple(e, it)) return null;
    const c = M.persona(e.cara), n = mayus(M.suj(GE.P[e.cara].n));
    if (it.falso) {
      it.falsoSabido = true; S().stats.falsosVistos++;
      if (M.prob(0.6)) { M.cambiarRep(-4); M.relacion(c, -1, 'falso'); return { mal: true, t: `${n} la voltea, la huele y te la regresa: es pirata. Todavía puedes conseguirle otra.` }; }
    }
    const v = pagoDe(e, it), gana = M.anotaVenta(it, v); S().efectivo += v;
    M.quitar(it.id); B().enc.l = activos().filter(x => x !== e); B().enc.ok++; M.relacion(c, 1, 'bien'); M.cambiarRep(1); c.sabidos = [...c.rasgos];
    if (e.esp && !activos().some(x => x.esp === e.esp)) M.programar(e.esp, 1);
    return { t: `${n} te paga ${$(v)}. ${e.gracias || M.elegir(['Y ya sabes de qué pie cojea.', 'Se va dando brinquitos.', 'Abraza su encargo como si lo hubiera perdido.', 'Hasta te chulea el changarro.', 'Le toma fotos por los cuatro lados.', 'Ya está pensando qué más pedirte.', 'De la emoción, se le olvida la bolsa.', 'Promete contárselo a medio mundo.'])}`, v, gana };
  }
  function encargosAmanece(aviso) {
    const viejos = activos().filter(e => e.vence && e.vence < S().dia);
    viejos.forEach(e => { const c = M.persona(e.cara); M.relacion(c, -1); M.cambiarRep(e.ant ? -5 : -2); B().enc.mal++; aviso(`Se venció el encargo ${M.de(GE.P[e.cara].n)}. ${M.elegir(['Se fue sin despedirse.', 'Lo consiguió en otro lado, y más barato.', 'Te esperó hasta que cerraste.', 'Borró tu nombre de su lista.', 'Dice que no hay problema, con cara de que sí.', 'Pasó, se asomó y se siguió de largo.'])}${e.ant ? ' Te había dejado anticipo, y eso se va a saber.' : ''}`, 'mal'); });
    if (viejos.length) B().enc.l = activos().filter(e => !viejos.includes(e));
    activos().filter(e => e.vence === S().dia).forEach(e => aviso(`Hoy se vence el encargo ${M.de(GE.P[e.cara].n)}: ${describe(e)}.`, 'mal'));
    const listos = activos().filter(e => sirven(e).length); if (listos.length) aviso(listos.length === 1 ? `Ya tienes lo que te encargó ${M.art(GE.P[listos[0].cara].n)}. Entrégalo antes de abrir.` : `Ya puedes entregar ${listos.length} encargos.`, 'bien');
  }
  /** ¿Hoy alguien viene a pedir algo? */
  const tocaEncargo = () => S().dia >= 4 && activos().filter(e => !e.esp).length < 3 && S().dia - B().enc.ult >= (B().enc.ok ? 2 : 1) && M.prob(S().dia <= 6 ? 0.7 : 0.4);
  /** Lo que andas buscando: ayuda a que caiga. */
  function busca() {
    const caben = new Set(M.tiposDeAqui().map(t => t.id)), e = activos().filter(x => !sirven(x).length && (!x.tipo || caben.has(x.tipo)));
    if (e.length && M.prob(0.16)) { const x = M.elegir(e); return x.tipo ? { tipo: x.tipo } : { cat: x.cat }; }
    if (hay('vitrina') && M.prob(0.13)) { const l = faltan().filter(t => caben.has(t) && !S().inv.some(i => i.tipo === t)); if (l.length) return { tipo: M.elegir(l) }; }
    return null;
  }

  /* ===== el local de enfrente ===== */
  /* cada jugada dura una semana. ops: [qué haces, costo, gente de más o de menos, cuánto le quita a ella, relación, probabilidad, qué pasó, si falla] */
  const JUGADAS = {
    botarga: { t: '¿Ya viste mi botarga? Es un colmillo de dos metros que baila cumbia. Los niños lo adoran. Los tuyos también.', n: 'Una botarga que baila',
      ops: [['Sacar a bailar al Guajolotrón', 0.12, 1, 1, 0, 1, 'Dos sonidos, {una calle}. El colmillo gigante se acerca bailando a tu lado y ya no se quiere regresar.'],
        ['Mojar {la banqueta}', 0, 0, 2, -2, 0.7, 'La botarga da tres vueltas que no estaban en la coreografía. Renata te mira desde enfrente, apuntando algo.', '[El|La] que se resbala eres tú, enfrente de todos. La botarga te ayuda a pararte.'],
        ['Llevarle agua a la botarga', 0, 0, 1, 1, 1, 'Adentro está el Milagros, sudando como tamal. «Usted sí es persona, jef[e|a].» Esa tarde baila mirando hacia tu puerta.']] },
    dosxuno: { t: 'Esta semana, todo al dos por uno. ¿Que cómo le hago? Muy fácil: primero le subo al doble.', n: 'Todo al dos por uno',
      ops: [['Hacer lo mismo, pero de verdad', 0.3, 2, 1, 0, 1, 'Te duele cada venta, pero la cola da vuelta en {la esquina}.'],
        ['Mandar al Güero a comprarle todo', 0.15, 0, 2, -1, 0.65, 'Le vacía el aparador y te lo revende a ti, el muy vivo. Pero ella se quedó sin mercancía hasta el jueves.', 'El Güero compró todo… y abrió su propio puesto en {la esquina}.'],
        ['Poner un letrero: «Aquí es uno por uno, y sirve»', 0, 1, 0, 1, 1, 'Renata cruza {la calle}, lo lee y se ríe sin querer. Se tapa la boca, pero ya la viste.']] },
    rumor: { t: 'Yo no digo que vendas pirata. Yo nada más digo que lo dicen. Bueno, que lo digo.', n: 'Un rumor sobre ti',
      ops: [['Examen público, con Miss Regla de juez', 0.08, 1, 1, 0, 0.8, 'Diez piezas, diez aciertos, diez con estrellita. El rumor se muere de pena.', 'Reprobaste una. Miss Regla te deja a la mitad {de la banqueta}, copiando cien veces «no volveré a adivinar».'],
        ['Contestar con otro rumor', 0, 0, 2, -2, 1, 'Dices que en su tienda espantan. A las dos horas hay gente con cámara. A ella no le hace gracia.'],
        ['Preguntarle de frente por qué', 0, 0, 1, 2, 1, '«Porque eres buen[o|a], mens[o|a]», contesta, y cierra la puerta. La abre otra vez. «No le digas a nadie.»']] },
    tarjeta: { t: 'Tarjeta de cliente frecuente: diez empeños y el onceavo te lo perdono. Ya la pidieron hasta tus parientes.', n: 'Tarjeta de cliente frecuente',
      ops: [['Tarjeta tuya, con sello de colmillo', 0.1, 1, 1, 0, 1, 'El Licenciado pone el sello con la pata. Hay gente que nada más viene por la pata.'],
        ['Falsificar la de ella', 0.03, 0, 2, -2, 0.6, 'De pronto todo el barrio va en el empeño once. Renata tarda dos días en hacer la cuenta.', 'Las tuyas quedaron mejor impresas. Se dio cuenta por eso.'],
        ['Pedirle una para ti', 0, 0, 0, 2, 1, 'Te la llena con tu nombre y el gremio: «competencia». Trae ya dos sellos. Dice que por antigüedad.']] },
    neon: { t: 'Es un anuncio de doce metros. Dicen que se ve desde el avión. ¿No duermes? Ponte antifaz.', n: 'Un anuncio de doce metros',
      ops: [['Vender antifaces en la puerta', 0.05, 1, 0, 1, 1, 'Se acaban en una tarde. Renata compra dos: uno para ella y otro para su abuelo, que de todos modos no duerme.'],
        ['Que el Tubas ensaye debajo a las seis', 0.1, 0, 2, -1, 1, 'Pum, pum, pum. A la tercera mañana, el anuncio se apaga a las diez como la gente decente.'],
        ['Hablarle a la compañía de luz', 0, 0, 2, -2, 0.55, 'Llegan, miden, se asustan y le cortan. Cuarenta casas recuperan la noche.', 'Llegan, miden y te la cortan a ti. A ella, no.']] },
    rey: { t: 'El Rey Billete graba hoy en mi local. Va a salir mi letrero, mi mostrador y mi mejor perfil, que son los dos.', n: 'El Rey Billete graba enfrente',
      ops: [['Colarte de extra', 0, 1, 0, 0, 0.6, 'Sales al fondo, desenfocad[o|a] y masticando. Es la parte que todos repiten.', 'El director te pone de árbol. En la edición quitaron el árbol.'],
        ['Que Juan Plata le dé serenata a esa hora', 0.12, 1, 2, -1, 1, 'Entra el mariachi a media toma. El Rey llora, canta con él y se va a grabar a {tu banqueta}.'],
        ['Prestarles sillas y sombra', 0.04, 0, 0, 2, 1, 'Renata te guarda una torta del catering. «Es que sobró», dice. Traía tu nombre.']] },
    caro: { t: 'Pago diez por ciento más por todo lo que te iban a vender a ti. ¿Te duele? Que te sobe tu gato.', n: 'Paga más por la mercancía',
      ops: [['Igualarle el precio', 0.25, 1, 1, 0, 1, 'La gente cruza {la calle} tres veces para ver quién sube más. Pierdes dinero, pero no clientela.'],
        ['Mandarle toda tu chatarra', 0, 0, 2, -1, 0.7, 'Le vendes lo que ni el Fierros quiso. Para el jueves su bodega parece la tuya cuando empezaste.', 'Te revisa pieza por pieza y te compra solo las buenas. Barato.'],
        ['Invitarle un café y hacer cuentas junt[o|a]s', 0.02, 0, 1, 2, 1, 'Le enseñas en una servilleta que pierde en cada compra. Guarda la servilleta. No da las gracias; dice «ajá».']] },
    cafe: { t: 'Regalo café. De máquina, con espuma y tu nombre mal escrito. ¿Qué ofreces tú, un gato?', n: 'Café gratis',
      ops: [['Que Doña Chelo saque su olla', 0.05, 2, 2, 0, 1, '«¿Café de máquina?» Doña Chelo lo dice como quien nombra una enfermedad. A las cinco de la tarde, la máquina de enfrente ya está en descuento.'],
        ['Ofrecer gato', 0, 1, 0, 1, 1, 'Pones un letrero: «Aquí hay gato». El Licenciado recibe en el mostrador, en horario de oficina. Funciona.'],
        ['Cambiarle el azúcar por sal', 0, 0, 1, -2, 0.75, 'La primera víctima es el Licenciado Timbres. Hay multa, y por triplicado.', 'Te equivocaste de bote: les pusiste canela. Ahora le queda mejor.']] },
    perro: { t: 'Adopté un perro. Es xoloitzcuintle, tiene pedigrí y cuatro mil seguidores. Se llama Interés Compuesto.', n: 'Un perro con seguidores',
      ops: [['Hacerle fotos al Licenciado', 0.06, 1, 1, 0, 0.75, 'Sale serio, con corbata, ignorando a la cámara. Es lo más honesto que ha visto la red.', 'Araña la cámara, el fondo y al fotógrafo. La foto sale preciosa, pero no se puede publicar.'],
        ['Presentarlos', 0, 0, 1, 2, 1, 'Se huelen, se miran y firman algo. Desde entonces el perro duerme la siesta de tu lado {de la calle}.'],
        ['Llevarle un hueso con listón', 0.02, 0, 0, 2, 1, '«Se dice gracias, Interés», le enseña Renata. El perro ladra. Ella también dice gracias, pero bajito.']] },
    apagon: { t: 'No te rías. Se me fue la luz. A mí nada más, a {toda la cuadra} no. ¿Qué me ves?', n: 'Se le fue la luz',
      ops: [['Pasarle un cable', 0.04, 0, 0, 3, 1, 'Cruzas {la calle} con cuarenta metros de extensión. Esa noche, su local y el tuyo prenden con el mismo enchufe. Se ve bonito.'],
        ['Hacer noche de velas en tu local', 0.06, 2, 1, 0, 1, 'Le pones velas, música y precio especial. Se llena. A las nueve, ella se sienta en {la banqueta} a oírla.'],
        ['Vender linternas en su puerta', 0, 1, 2, -2, 1, 'Vendes treinta. Ella te compra una y te la avienta. Todavía alumbra.']] },
    barda: { t: 'Pinté una raya a {media calle}. De aquí para allá es mío. Tu gato, si se descuida, también.', n: 'Una raya a {media calle}', no: 'canal',   // en el agua no se puede pintar
      ops: [['Pintarla de colores, con todos los niños', 0.05, 1, 0, 2, 1, 'Termina siendo un avioncito de cuarenta cuadros. Renata brinca hasta el once cuando cree que nadie la ve.'],
        ['Mover la raya tres metros en la noche', 0, 1, 1, -1, 0.7, 'Amanece con media tienda del lado equivocado. Mide, vuelve a medir y mira al gato.', 'La pintura estaba fresca. Tus huellas van de tu puerta a la raya, y de regreso.'],
        ['Cobrarle la sombra de tu letrero', 0, 0, 0, 1, 1, 'Te manda un recibo por la vista de su aparador. Le contestas con otro por el ruido. Van en el recibo catorce y ya nadie está enojado.']] },
    robo: { t: '¡Contraté a tu mejor cliente de recomendador! Le pago por hablar mal de ti. Lo malo es que se emociona y habla bien.', n: 'Un recomendador a sueldo',
      ops: [['Contratarlo tú también', 0.08, 1, 1, 0, 1, 'Cobra de los dos lados y habla bien de todos. El barrio nunca había tenido tan buena autoestima.'],
        ['Hacerle plática al recomendador', 0, 1, 0, 1, 1, '«Allá pagan», te confiesa, «pero aquí me escuchan.» Trae a tres primos.'],
        ['Ponerle micrófono', 0.05, 0, 2, -1, 0.7, 'Se le olvida que está prendido. Todo el barrio oye lo que opina de los precios de enfrente.', 'Se avienta cuatro horas de su vida. Nadie compra nada en ninguna de las dos tiendas.']] },
  };
  /** A donde te mudas, al otro día amanece enfrente. Nunca lo admite. */
  const SIGUE = {
    puesto: 'Renata te vio regresar y regresó también. Está enfrente, como siempre.', esquina: 'Renata ya puso su letrero enfrente del tuyo. Dice que ella llegó primero.',
    metro: 'Renata abrió del otro lado del pasillo. Dice que ella siempre viaja en metro.', bodega: 'Renata rentó la bodega de enfrente. Dice que es pura casualidad.', nave: 'Renata ya está en la nave de enfrente. Dice que se equivocó de dirección y que ya se queda.',
    canal: 'Renata amarró su trajinera enfrente de la tuya. Dice que siempre le gustó el agua.', portal: 'Renata abrió en el portal de enfrente. Dice que vino por pan y se le hizo tarde.', casona: 'Renata rentó la casona de enfrente. Dice que la tuya le tapaba la vista.',
    piso30: 'Renata rentó la oficina de enfrente. En el elevador se hizo la sorprendida.', penthouse: 'Renata puso su local en la azotea de la torre de enfrente. Te saluda con binoculares.', reino: 'Renata ya te estaba esperando enfrente, recargada en la escoba. «Te dije», dice.',
  };
  const cobroJugada = o => M.redondear(M.media() * o[1]);
  /** Ya colgaron el letrero juntos: se acabaron las jugadas y el marcador, y el aparador te hace precio. */
  const socios = () => !!S().enc.f.aliada;
  /** Lunes: Renata estrena jugada y cambia su aparador. */
  function lunes() {
    const r = B().riv, van = Object.keys(JUGADAS).filter(k => k !== r.jug && !M.estoy(JUGADAS[k].no)), ops = van.filter(k => !r.usadas.includes(k)); if (!ops.length) r.usadas = [r.jug];
    r.jug = M.elegir(ops.length ? ops : van); r.usadas.push(r.jug); r.resp = -1; r.efe = 0; r.cli = 0; r.yo = 0; r.ella = 0; r.sem++;
    surtir();
  }
  /** Su aparador: la muy viva ya sabe qué andas buscando, y te lo cobra. */
  function surtir() {
    const r = B().riv, quiere = [...activos().filter(e => !sirven(e).length && (e.tipo || e.cat)).map(e => ({ tipo: e.tipo, cat: e.cat, rarMin: e.rar })), ...faltan().filter(t => !S().inv.some(i => i.tipo === t)).map(t => ({ tipo: t }))];
    r.ap = Array.from({ length: 3 }, (_, i) => {
      const q = i < 2 && quiere.length ? quiere.splice(Math.floor(M.azar() * quiere.length), 1)[0] : {}, it = M.genObjeto({ ...Object.fromEntries(Object.entries(q).filter(([, v]) => v != null)), pFalso: 0.1 });
      it.robado = false; it.pide = M.redondear(M.valorAparente(it) * M.entre(0.82, 1.12) * (q.tipo || q.cat ? 1.12 : 1) * (1 - 0.03 * M.limitar(r.rel, -4, 6)) * (socios() ? 0.88 : 1)); return it;
    });
  }
  function comprarEnfrente(id) {
    const r = B().riv, it = r.ap.find(x => x.id === id); if (!it || S().efectivo < it.pide || M.espacio() <= 0) return null;
    S().efectivo -= it.pide; it.costo = it.pide; it.dia = S().dia; delete it.pide; r.ap = r.ap.filter(x => x !== it); S().inv.push(it); M.catalogar(it); return it;
  }
  /** Contestar la jugada de la semana. */
  function contestar(i) {
    const r = B().riv, o = JUGADAS[r.jug].ops[i], c = Math.min(cobroJugada(o), S().efectivo); S().efectivo -= c; if (S().hoy) S().hoy.cuenta.otros -= c;
    const ok = o[5] >= 1 || M.prob(Math.min(0.95, o[5] + Math.min(10, M.hab('percepcion')) * 0.015));
    r.resp = i; r.rel = M.limitar(r.rel + o[4], -10, 10);
    if (ok) { r.cli = o[2]; r.efe = o[3]; r.calle = M.limitar(r.calle + (o[2] + o[3]) * 2, 0, 100); if (o[2] > 0 && S().hoy) S().hoy.total = Math.min(14, S().hoy.total + o[2]); }
    return ok ? o[6] : o[7];
  }
  /** Al cerrar el día se cuentan los tratos de los dos lados de la calle. El domingo hay ganador. */
  function rivalNoche(noche) {
    const r = B().riv; if (!r.desde || socios() || M.enReino() || S().descanso) return;   // a los reinos Renata no llega: su semana se queda en pausa
    r.yo += S().hoy?.tratos || 0;
    r.ella += Math.max(0, Math.round((S().hoy?.total || M.tienda().cli) * 0.74 * r.ritmo + M.entre(-1.5, 1.5) - r.efe * 0.35));   // le llega casi la misma gente que a ti
    if (S().dia % 7 === 0 && r.jug) {
      const gano = r.yo >= r.ella, d = Math.min(12, Math.abs(r.yo - r.ella)), otra = completo() === 'fiesta' ? 4 : 0;
      r.calle = Math.round(M.limitar(r.calle + (gano ? 7 + d * 0.6 : -6 - d * 0.6) + otra, 0, 100)); const k = M.dif().riv; r.ritmo = M.limitar(r.ritmo + (gano ? k.sube : -k.baja), 0.6, 1.4);   // aprende rápido, pero también se cansa
      r[gano ? 'g' : 'p']++; r.hist.push([r.yo, r.ella]); S().enc.f.barrer = gano ? 'ella' : 'tu';
      if (gano) M.cambiarRep(2);
      noche(r.yo === r.ella ? `Semana contra Casa Garra: ${r.yo} tratos cada quien. El empate es tuyo: le toca barrer a ella.` : `Semana contra Casa Garra: tú, ${r.yo} tratos; Renata, ${r.ella}. ${gano ? 'Le toca barrer tu lado.' : 'Te toca barrer el suyo.'}`, gano ? 'bien' : 'mal');
      return gano;
    }
  }

  /* ===== volados: cuando ya casi hay trato y nadie afloja ===== */
  const NO_JUEGA = ['monja', 'cura', 'danzante', 'wixarika', 'policia'];
  /** Si pierdes, el precio se corre en tu contra lo mismo que querías ganar. */
  const siPierdes = x => { const n = S().hoy.visita.neg, d = Math.abs(n.precio - Math.round(x)); return Math.max(1, n.modo === 'venta' ? n.precio - d : n.precio + d); };
  function puedeVolado(x) {
    const v = S().hoy?.visita, n = v?.neg; if (!hay('volado') || v?.tipo !== 'cliente' || n.estado !== 'abierto' || n.vol) return '';
    if (!n.ronda) return 'Primero ofrece algo';
    if (NO_JUEGA.includes(M.cliente(v.cliente)?.cara)) return 'No juega volados';
    if (Math.abs(n.precio - x) / Math.max(n.precio, x) > 0.3) return 'Acerca tu oferta';
    if (Math.round(x) === n.precio) return 'Mueve tu oferta';
    if (n.modo !== 'venta' && siPierdes(x) > S().efectivo) return 'Si pierdes, no te alcanza';
    if (n.modo !== 'venta' && M.espacio() <= 0) return 'No tienes lugar';
    return 'ok';
  }
  const pVolado = () => 0.5 + Math.min(0.14, Math.max(0, M.hab('suerte')) * 0.012);
  function volado(x) {
    if (puedeVolado(x) !== 'ok') return null;
    const n = S().hoy.visita.neg, gano = M.prob(pVolado()), v = B().vol; n.vol = true; v.n++; if (gano) v.g++;
    return { gano, r: M.cerrar(gano ? x : siPierdes(x)) };
  }

  /* ===== lotería: los jueves, en la plaza ===== */
  const CARTAS = [
    ['g', 'mictlantecuhtli', 'La Muerte', 'La que no pide cita.'], ['g', 'luzbel', 'El diablo', 'Pórtate bien, que este apunta.'], ['g', 'fifi', 'La dama', 'Con perro fino y tarjeta ajena.'],
    ['g', 'ricachon', 'El catrín', 'Muy peinado, y debe la renta.'], ['g', 'gato', 'El gato', 'El único jefe de este local.'], ['g', 'abuela', 'La chancla', 'Vuela, pega y regresa.'],
    ['g', 'vecina', 'El chisme', 'Yo no dije nada, pero ahí les va.'], ['g', 'taquero', 'El taco', 'Con copia, con todo y con fe.'], ['g', 'xolotl', 'El perro', 'Cruza el río y pide hueso.'],
    ['g', 'llorona', 'La Llorona', '¡Ay, mis hiiijos! ¿Quién los trae?'], ['g', 'luchador', 'El luchador', 'Dos de tres caídas y una con el sobador.'], ['g', 'mariachi', 'El mariachi', 'Llora bonito y cobra por hora.'],
    ['g', 'payaso', 'El payaso', 'Se ríe por fuera y fía por dentro.'], ['g', 'novia', 'La novia', 'Vestida y alborotada.'], ['g', 'candidato', 'La promesa', 'Florece cada seis años.'],
    ['g', 'chamaco', 'El niño', 'Rompió el vidrio y juró que no.'], ['g', 'tlaloc', 'La lluvia', 'Cae a las seis, cuando sales de trabajar.'], ['c', 'guitarra', 'La guitarra', 'Llora si la aprietan.'],
    ['c', 'violin', 'El violín', 'Rechina o enamora, según el tío.'], ['c', 'trompeta', 'La trompeta', 'Despierta hasta al difunto.'], ['c', 'telefono', 'El teléfono', 'Si es del banco, no estoy.'],
    ['c', 'radio', 'La radio', 'Canta sola y nunca cobra.'], ['c', 'relojbolsillo', 'El reloj', 'Siempre dice que ahorita.'], ['c', 'anillo', 'El anillo', 'Entra fácil y sale con abogado.'],
    ['c', 'corona', 'El penacho', 'El que anda de paseo en Viena.'], ['c', 'moneda', 'El centenario', 'Por él ya no se hablan los primos.'], ['c', 'dragon', 'El alebrije', 'Eso soñé por cenar pesado.'],
    ['c', 'guantes', 'Los guantes', 'Con cariño, pero con fuerza.'], ['c', 'pelota', 'El balón', '¡No era penal!'], ['c', 'mascara', 'La máscara', 'Quien la pierde, pierde la cara.'],
    ['c', 'oso', 'La piñata', 'Le pegan entre todos y todavía invita.'], ['c', 'acordeon', 'El acordeón', 'Se estira para el norte.'], ['c', 'caracol', 'El caracol', 'Despacito y con casa propia.'],
    ['c', 'maracas', 'Las maracas', 'Puro ruido, como mi cuñado.'], ['c', 'tele', 'La tele', 'Dos golpes y agarra señal.'], ['c', 'plancha', 'La plancha', 'Deja marca en la camisa y en el alma.'],
    ['c', 'quinque', 'El quinqué', 'Se va la luz y él se luce.'], ['c', 'tren', 'El tren', 'Ya se va, ya se va… y no se va.'], ['c', 'trompo', 'El trompo', 'Baila dormido y no se cansa.'],
    ['c', 'milagro', 'El corazón', 'Se empeña fácil y se recupera tarde.'], ['c', 'huevo', 'El huevo', 'Para la limpia o para el desayuno.'], ['c', 'campana', 'La campana', 'Salvó a más de un boxeador.'],
    ['c', 'silla', 'La silla', 'Te paraste y ya perdiste.'], ['c', 'molcajete', 'El molcajete', 'Pica, muele y no perdona.'], ['c', 'rebozo', 'El rebozo', 'Carga niño, leña y penas.'],
    ['c', 'sombrero', 'El sombrero', 'Da sombra a dos y a un caballo.'], ['c', 'muneca', 'La muñeca', 'No la dejes viendo a la cama.'], ['c', 'botas', 'Las botas', 'Izquierda, derecha, y ya bailaste.'],
    ['c', 'craneo', 'La calavera', 'Así de guap[o|a] vas a quedar.'], ['c', 'tequila', 'El tequila', 'Uno y nos vamos. Mentira.'], ['c', 'baul', 'El baúl', 'Cobijas arriba, secretos abajo.'],
    ['c', 'guajolote', 'El guajolote', 'En el extranjero le dicen pavo.'], ['c', 'tambor', 'El tambor', 'Si retumba, ya empezó.'], ['c', 'herradura', 'La herradura', 'Hay un caballo descalzo.'],
  ];
  const LINEAS = (() => { const l = []; for (let i = 0; i < 4; i++) { l.push([0, 1, 2, 3].map(k => i * 4 + k)); l.push([0, 1, 2, 3].map(k => k * 4 + i)); } l.push([0, 5, 10, 15], [3, 6, 9, 12], [0, 3, 12, 15], [5, 6, 9, 10]); return l; })();
  const barajar = n => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(M.azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hayLoteria = () => hay('loteria') && M.diaSemana() === 3 && B().lot.ult !== S().dia;
  const entrada = () => M.redondear(M.media() * 0.22);
  const tablas = () => Array.from({ length: 3 }, () => barajar(54).slice(0, 16));
  function sentarse(tabla, ayuda) {
    const l = B().lot, c = entrada(); if (!hayLoteria() || S().efectivo < c) return null;
    S().efectivo -= c; l.ult = S().dia; l.n++;
    const reto = l.reto, quien = reto === 'luzbel' ? ['luzbel', 'fortuna', 'abuelo'] : ['fortuna', M.elegir(['abuelo', 'vecina', 'taquero', 'velador']), B().riv.desde && M.prob(0.5) ? 'renata' : M.elegir(['monja', 'barrendero', 'mezcalera', 'chamaco'])];
    const riv = quien.map(cara => ({ cara, t: barajar(54).slice(0, 16), listo: 0 }));
    return (l.j = { tabla, mazo: barajar(54), i: 0, puse: [], riv, bote: c * 4, c, reto, ayuda: !!ayuda, falsas: 0, fin: '' });
  }
  const cantadas = j => j.mazo.slice(0, j.i);
  const lineaDe = (t, puse) => LINEAS.find(l => l.every(k => puse.includes(t[k])));
  /** Canta la siguiente carta. Los demás marcan solos, y a veces se tardan en darse cuenta. */
  function canta() {
    const j = B().lot.j; if (!j || j.fin) return null;
    if (j.i >= 54) { j.fin = 'nadie'; S().efectivo += j.c; return null; }   // se acabó la baraja y nadie gritó: a cada quien lo suyo
    // con suerte, la carta que te falta sale antes
    if (M.prob(Math.min(0.16, Math.max(0, M.hab('suerte')) * 0.013))) { const k = j.mazo.findIndex((c, i) => i >= j.i && j.tabla.includes(c)); if (k > j.i) [j.mazo[j.i], j.mazo[k]] = [j.mazo[k], j.mazo[j.i]]; }
    const c = j.mazo[j.i++], ya = cantadas(j); if (j.ayuda && j.tabla.includes(c)) j.puse.push(c);
    for (const r of j.riv) {
      if (r.listo) { if (M.prob(Math.min(0.95, (r.cara === 'luzbel' ? 0.75 : r.cara === 'fortuna' && !S().enc.f.suerteDevuelta ? 0.12 : 0.5) * M.dif().plaza))) { j.fin = r.cara; break; } }
      else if (lineaDe(r.t, ya)) r.listo = 1;
    }
    if (j.fin) terminar(); return c;
  }
  function marcar(c) { const j = B().lot.j; if (!j || j.fin || !j.tabla.includes(c)) return false; if (j.puse.includes(c)) { j.puse = j.puse.filter(x => x !== c); return 'quita'; } if (!cantadas(j).includes(c)) return false; j.puse.push(c); return 'pone'; }
  function buenas() {
    const j = B().lot.j; if (!j || j.fin) return null; const l = lineaDe(j.tabla, j.puse.filter(c => cantadas(j).includes(c)));
    if (!l) { j.falsas++; return { ok: false }; }
    j.fin = 'tu'; j.linea = l; terminar(); return { ok: true };
  }
  function terminar() {
    const j = B().lot.j, gano = j.fin === 'tu';
    if (gano) { B().lot.g++; j.premio = j.ayuda ? Math.round(j.bote * 0.8) : j.bote; S().efectivo += j.premio; M.cambiarRep(1); if (j.reto) { S().enc.f['gano_' + j.reto] = true; B().lot.reto = ''; S().enc.pend = S().enc.pend.filter(p => p.id !== 'luzsuerte'); M.programar('luzpierde', 1); } }
    else if (j.reto) S().enc.f['perdio_' + j.reto] = S().dia;
  }

  /* ===== la trama: boletas y pistas ===== */
  const BOLETAS = [
    { id: 'suerte', h: 1, prenda: 'Una suerte, en buen estado', de: 'fortuna', idea: 'Volados y lotería' },
    { id: 'boda', h: 2, prenda: 'Una boda, sin usar', de: 'maestra', y: 'relojero', idea: 'Encargos' },
    { id: 'firma', h: 3, prenda: 'Una firma, con rúbrica', de: 'pinceles', idea: 'Decorar el local' },
    { id: 'baile', h: 4, prenda: 'Un baile, el último', de: 'abuela', idea: 'Las fechas del año' },
    { id: 'voz', h: 5, prenda: 'Una voz, de notario', de: 'gato', idea: 'El Licenciado' },
    { id: 'amistad', h: 6, prenda: '', de: 'don', idea: 'El local de enfrente' },
    { id: 'recuerdos', h: 7, prenda: 'Recuerdos, uno por año', de: 'anselmo', idea: 'La vitrina' },
  ];
  /** 1: ya sabes de quién es. 2: la traes tú. 3: volvió con su dueño. -1: ya no se pudo. */
  const boleta = (id, n) => { if (n != null) B().bol[id] = n; return B().bol[id] || 0; };
  const devueltas = () => BOLETAS.filter(b => boleta(b.id) === 3).length;
  const PISTAS = {
    apagon: ['El barrio', 'Se fue la luz y la Muerte bajó a tomarse un café.'],
    domino: ['Don Beto', 'Tu abuelo perdió el barrio jugando dominó. Lo supo por Don Nicanor.'],
    acapulco: ['Doña Tuper', 'Lo vendió para irse a Acapulco con una trapecista.'],
    hueco: ['Don Beto', 'Nadie se acuerda de nada de esa noche. Ni de haber cenado.'],
    cafe: ['Doña Chelo', 'Regateó siete horas con un señor muy flaco que se tomó tres tazas.'],
    cajas: ['Renata', 'Su abuelo cuenta dormido: una, dos, tres… hasta catorce. Y luego llora.'],
    hoja: ['Lic. Timbres', 'Al pagaré le falta una hoja. Tiene mordidas chiquitas.'],
    polvora: ['Don Lechuza', 'Nicanor lo mandó a su casa temprano. La bodega olía a pólvora.'],
    novedad: ['Barraza', 'El expediente dice «Sin novedad». Lo firmó él y no se acuerda.'],
    socio: ['La tabla vieja', 'El negocio se llamaba «Colmillo y Garra». Eran socios.'],
    fila: ['Catalina Huesos', 'Afuera había fila: trescientos cuarenta y siete, formados antes de tiempo.'],
    foto: ['Dra. Rueda', 'Una foto: tres hombres, una mesa y un gato con pluma.'],
    cigarros: ['La caja fuerte', 'Media boleta en blanco y unos cigarros sin abrir. Nicanor no fuma.'],
    cuetes: ['Don Nicanor', 'Las catorce cajas eran de cuetes, y eran suyas.'],
    verdad: ['El Licenciado', 'La Muerte llegó temprano con una lista. Estaban todos. También tú.'],
  };
  const MENTIRA = { domino: 'socio', acapulco: 'fila' };         // qué pista tumba a cuál
  const pista = id => { const l = B().pis; if (l.includes(id)) return ''; l.push(id); return ''; };
  const sabe = id => B().pis.includes(id);

  /* ===== enganches con el motor ===== */
  function amanece(aviso) {
    const s = S(), f = hoyEs(), d = s.dia, r = B().riv;
    if (f) { aviso(`Hoy es ${f.n[0] === 'L' || f.n[0] === 'E' ? minus(f.n) : f.n}. ${f.d}`, 'bien'); B().fies++; const id = s.descanso ? '' : f.baile && !s.infinito && B().paso < 4 && s.enc.vistos.caja ? 'baile' + B().paso : M.enReino() && f.esc !== 'altar' ? '' : f.esc; if (id && !s.enc.pend.some(p => p.id === id)) s.enc.pend.unshift({ id, dia: s.dia, datos: {} }); }
    else if (quincena() && d > 1) aviso('Hoy es quincena: llega más gente y paga 8 % más.', 'bien');
    const v = FECHAS[fecha(d + 3).k]; if (v?.cat && (s.infinito || d + 3 <= D.REGLAS.ultimoDia)) { s.moda = s.moda.filter(m => m.cat !== v.cat); s.moda.push({ cat: v.cat, mult: v.por, hasta: d + 3, fiesta: v.n }); aviso(`En tres días es ${v.n[0] === 'L' || v.n[0] === 'E' ? minus(v.n) : v.n}. Desde hoy sube: ${D.CATS[v.cat].toLowerCase()}.`); }
    encargosAmanece(aviso);
    if (r.desde && M.diaSemana() === 0 && !socios() && !M.enReino() && !s.descanso) { lunes(); if (!s.enc.pend.some(p => p.id === 'jugada')) M.programar('jugada', 0); }
    else if (r.desde && [0, 3].includes(M.diaSemana())) surtir();
    // Luzbel sigue con la suerte de la tía: cada diez días vuelve a presumirla, y así siempre hay otra forma de quitársela
    const l = B().lot; if (l.reto === 'luzbel' && d - (l.desde ??= d) >= 10) { l.desde = d; if (!s.enc.pend.some(p => p.id === 'luzsuerte')) M.programar('luzsuerte', 0); }
    if (hayLoteria()) aviso(`Es jueves: al cerrar hay lotería en la plaza.${M.estoy('tlalocan') ? ' Lolo te lleva en canoa.' : M.estoy('sol') ? ' Se baja por el elevador.' : ''}`, 'bien');
    if (r.desde && r.desde < s.diaMudanza && d === s.diaMudanza + 1 && !socios() && !M.enReino()) aviso(SIGUE[s.hist.deReino ? 'reino' : M.tienda().id]);
  }
  const noche = n => rivalNoche(n);
  /** Lo que valen la vitrina y los adornos dentro de tu patrimonio. */
  const vale = () => { const b = S().bar; return b ? suma(Object.values(b.vit).flat().map(p => p.v)) + suma(b.deco.tengo.map(k => { const [e, r] = k.split('-'); return COSTO[e] ? costoDeco(r, e) : 0; })) : 0; };
  /** Una partida que ya venía empezada: se le ponen al corriente las cosas que ya vivió. */
  function alcanza() {
    const s = S(), v = s.enc.vistos; s.bar = nuevo(); const b = s.bar;
    if (v.cafe) b.pis.push('cafe'); if (v.pagare) b.pis.push('hoja'); if (v.confiesa) b.pis.push('cuetes');
    if (s.dia >= 9) { b.enc.ult = s.dia; }
    return b;
  }
  /** Rellena lo que falte, por si la partida es de una versión anterior a esta. */
  const completa = (a, b) => { for (const [k, v] of Object.entries(b)) if (a[k] === undefined) a[k] = v; else if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object') completa(a[k], v); return a; };

  return {
    nuevo, abre, hay, alcanza, completa, fecha, quincena, hoyEs, vienen, FECHAS,
    SALAS, sala, puestas, llena, llenas, abierta, deSala, faltaTipo, faltan, poner,
    ESTILOS, RANURAS, PIEZAS, valorDeco, costoDeco, tieneDeco, decorar, completo, bonos, clientes, calleCli, fVenta, fPac,
    nuevoEncargo, aceptar, activos, cumple, sirven, pagoDe, entregar, describe, lo, tocaEncargo, busca,
    JUGADAS, cobroJugada, socios, lunes, surtir, comprarEnfrente, contestar,
    puedeVolado, siPierdes, pVolado, volado, CARTAS, LINEAS, hayLoteria, entrada, tablas, sentarse, cantadas, lineaDe, canta, marcar, buenas,
    BOLETAS, boleta, devueltas, PISTAS, MENTIRA, pista, sabe, amanece, noche, vale,
  };
})();
