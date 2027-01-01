/* Con Colmillo: la historia del abuelo, las visitas del más allá, los encuentros del barrio y lo que dice la gente al regatear. */
globalThis.HISTORIA = (() => {
  const M = globalThis.MOTOR, D = globalThis.DATOS, GE = globalThis.GENTE;
  const S = () => M.estado();
  const $ = v => M.dinero(v);

  let falto = false;   // para avisar cuando un castigo cuesta más de lo que traes
  const paga = v => { falto ||= v > S().efectivo; v = Math.min(v, S().efectivo); S().efectivo -= v; S().hoy.cuenta.otros -= v; return v; };
  const cobra = v => { S().efectivo += v; S().hoy.cuenta.otros += v; };
  // montos que crecen con el negocio
  const escala = k => Math.max(20, M.redondear(M.media() * k));
  const guardia = () => M.empleado('guardia');
  const flag = (k, v = true) => { S().enc.f[k] = v; };
  const f = k => S().enc.f[k];
  const gente = (n, dias) => M.correVoz(n, dias);
  const minus = t => t[0].toLowerCase() + t.slice(1), mayus = t => t[0].toUpperCase() + t.slice(1);
  function meter(it) { S().inv.push(it); M.catalogar(it); return it; }
  function regalo(o) {
    if (M.espacio() <= 0) { const v = escala(0.5); cobra(v); return `No cabía en la bodega, así que lo cambiaste por ${$(v)}.`; }
    const it = M.genObjeto(o); it.autentico = !it.falso; meter(it);
    return `Recibes: ${M.nombreObjeto(it)}.`;
  }
  function fragmento(n) { if (!S().fragmentos.includes(n)) S().fragmentos.push(n); return `Tienes ${S().fragmentos.length} de 4 pedazos del Colmillo de Oro.`; }
  function destrozo(pre) {
    const it = M.libres().filter(i => i.estado > 0 && !i.magia); if (!it.length) return pre + ' No había nada que romper.';
    const x = M.elegir(it); x.estado = Math.max(0, x.estado - 2); return `${pre} Quedó maltratado: ${M.nombreObjeto(x)}.`;
  }

  /* ---------- lo del más allá ---------- */
  const veces = id => S().hist.vis?.[id] || 0;
  const turno = (id, l, desde = 0) => l[Math.max(0, veces(id) - desde) % l.length];   // lo que toca decir hoy: va cambiando en cada visita, para no repetir lo de la otra vez
  const segun = (id, primera, ...otras) => veces(id) ? turno(id, otras, 1) : primera;   // la primera vez se presenta; cuando regresa, ya se conocen
  const debe = id => S().hist.favores.includes(id);
  const favor = id => {
    const h = S().hist; if (debe(id)) { M.cambiarRep(2); gente(2, 3); return ' Te deja su bendición: tres días llega más gente.'; }
    h.favores.push(id); const luego = E[id].cap >= 3 && !f('verdad') && !f('luegoCuenta'); if (luego) flag('luegoCuenta');
    return ` Te debe un favor. Ya juntaste ${h.favores.length === 1 ? 'uno' : h.favores.length}.${luego ? ' Al salir dice: «De aquella noche, primero que hable quien la firmó.»' : ''}`;
  };
  /** Mete a la bodega un objeto con poder. */
  function dar(id, costo = 0) {
    const it = M.objetoMagico(id); it.costo = costo; S().inv.push(it); S().mag.tuvo[id] = S().dia; if (id === 'guajolote') S().mag.huevo = S().dia;
    const t = D.TIPO[id]; return `Ya es tuyo: ${minus(t.nombres[0])}. ${t.bueno}${t.malo ? ' ' + t.malo : ''}`;
  }
  /** Opción de compra de un objeto con poder; si ya lo tuviste, no vuelve a salir. */
  const merca = (id, k, dicho = '') => { const c = escala(k); return M.falta(id) ? [{ t: `Comprarle ${minus(D.TIPO[id].nombres[0])} (${$(c)})`, si: S().efectivo >= c && M.espacio() > 0, no: M.espacio() <= 0 ? 'No tienes lugar' : 'No te alcanza', a: () => { paga(c); return (dicho ? dicho + ' ' : '') + dar(id, c); } }] : []; };
  const mejor = (cat, ok = () => true) => M.libres().filter(i => !i.magia && D.TIPO[i.tipo].cat === cat && !(i.falso && i.falsoSabido) && ok(i)).sort((a, b) => M.valorAparente(a) - M.valorAparente(b))[0];

  /** La más barata de las que sirven: a nadie le quitan su mejor pieza sin avisar. */
  const barata = ok => M.libres().filter(i => !i.magia && ok(i)).sort((a, b) => M.valorAparente(a) - M.valorAparente(b))[0];
  const nombra = l => lista([...l.slice(0, 3).map(i => minus(M.nombreObjeto(i))), ...(l.length > 3 ? [`${l.length - 3} más`] : [])]);

  /* cada opción: { t: texto, si?: condición, no?: por qué está bloqueada, a: () => resultado } */
  const E = {
    /* ===== la historia del abuelo ===== */
    anselmo1: {
      cara: 'anselmo', trama: true, si: s => s.dia >= 3,
      texto: () => 'No grites, que despiertas al gato. Sí, soy yo. Bueno, lo que quedó. Te dejé el changarro, los apodos… y una deudita. No es con el banco.',
      // sus respuestas están en tramas.js («cambia»)
    },
    rueda1: {
      cara: 'arqueologa', trama: true, si: s => s.dia >= 5,
      texto: () => 'Tu abuelo no nada más se apellidaba Colmillo: también tenía uno, de oro, y lo partió en cuatro. Es el sello de un trato muy viejo. Creo que un pedazo está enterrado en este mismo barrio.',
      ops: () => { const c = escala(0.9); return [
        { t: `Pagar la excavación (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.programar('rueda1b', 3); return 'La doctora guarda el dinero en el sombrero. «Tres días», promete.'; } },
        { t: 'Prestarle una pala y buena suerte', a: () => { M.programar('rueda1b', 6); return 'Acepta la pala. «Tardaré el doble, pero cavaré con coraje.»'; } },
      ]; },
    },
    rueda1b: {
      cara: 'arqueologa', trama2: true,
      texto: () => 'Estaba debajo de un puesto de elotes. Es el primer pedazo. Trae unas letras grabadas: «Vale por un…». Ahí se corta. Es tuyo.',
      ops: () => [{ t: 'Guardarlo en la caja fuerte', a: () => fragmento(1) + ' Dicen que el siguiente anda rodando por la Zona Industrial.' }],
    },
    cafe: {
      cara: 'abuela', trama: true, si: s => s.fragmentos.includes(1) && s.dia >= 10,
      texto: () => 'Ese pedacito yo lo conozco. Yo estuve esa noche, mij[o|a]. Yo hice el café. Tu abuelo regateó siete horas con… ese señor. Y ese señor se tomó tres tazas.',
      // sus respuestas están en tramas.js («cambia»)
    },
    pagare: {
      cara: 'licenciado', trama: true, si: s => M.llego('bodega') && s.dia > s.diaMudanza,
      texto: () => S().infinito ? 'Apareció la copia del pagaré, en una carpeta que decía «No abrir». Ya no debe nada, [joven|señorita]: es puro recuerdo. Firma su abuelo. Y la otra firma… todavía quema.' : 'Apareció este documento en el archivo, en una carpeta que decía «No abrir». Es un pagaré. «Vale por un barrio, con calles, puestos y perros.» Firma su abuelo. Y la otra firma… quema.',
      ops: () => { const c = escala(0.4); return S().infinito ? [
        { t: 'Leerla con calma, ahora que se puede', a: () => { flag('letra'); return '«Cláusula 7: el deudor podrá llevar testigos de peso. Cláusula 8: se acepta regateo.» El licenciado voltea la hoja. «Aquí falta una. Trae mordidas. Déjeme buscarle.»'; } },
        { t: 'Guardarla en la lata de galletas', a: () => 'Queda junto a la foto de tu abuelo. «Oiga», dice el licenciado desde la puerta, «a ese papel le falta una hoja. Trae mordidas. Déjeme buscarle.»' },
      ] : [
        { t: `Pagar por leer la letra chiquita (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); flag('letra'); return '«Cláusula 7: el deudor podrá llevar testigos de peso. Cláusula 8: se acepta regateo.» El licenciado se persigna con el sello.'; } },
        { t: 'Preguntar si se puede impugnar', a: () => '«¿Impugnar? ¿Ante quién, [joven|señorita]?» Voltea a ver el piso, que está tibio. «Mejor vaya juntando.»' },
        { t: 'Fingir que tú no eres tú', a: () => { M.cambiarRep(-1); return 'Saca otra hoja. «Aquí dice: si finge que no es, sí es.» Tu abuelo ya te conocía.'; } },
      ]; },
    },
    guero: {
      cara: 'nervioso', trama: true, si: s => M.llego('bodega') && s.dia - s.diaMudanza >= 3 && s.fragmentos.includes(1),
      texto: () => 'Oye, oye… traigo un cacho de oro raro. Se cayó de un camión. El camión estaba en un museo. ¿Lo quieres o qué?',
      ops: () => { const c = escala(1.2); return [
        { t: `Comprarlo sin preguntar (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.cambiarRep(-10); return 'El Güero sale corriendo aunque nadie lo sigue. ' + fragmento(2); } },
        { t: 'Que tu cadenero le haga plática', si: !!guardia(), no: 'Necesitas un cadenero', a: () => { M.cambiarRep(-3); return `${M.suj(guardia().nombre)} solo tuvo que tronarse los dedos. ` + fragmento(2); } },
        { t: 'Avisar a la policía', a: () => { M.cambiarRep(12); M.programar('comandanteGracias', 4); return 'El comandante Barraza llega en dos minutos. Raro en él.'; } },
      ]; },
    },
    comandanteGracias: {
      cara: 'policia', trama2: true,
      texto: () => 'El museo dice que esta pieza ni siquiera es suya. Venía con el nombre de su abuelo. Firme aquí y llévesela.',
      ops: () => [{ t: 'Firmar', a: () => fragmento(2) }],
    },
    anselmo2: {
      cara: 'anselmo', trama: true, urge: true, plazo: true, si: s => M.llego('portal') && s.dia > s.diaMudanza,
      texto: () => 'Mírate nada más, con portales y toda la cosa. Oye: en este pueblo se asoman los de arriba, los de abajo y los de en medio. Trátalos bien. A la hora de la hora, son los únicos testigos que la Muerte respeta.',
      ops: () => [
        { t: '¿Cómo se trata a un dios?', a: () => '«Como a una suegra: les ofreces algo, no les discutes y no les cobras el café.» Se queda pensando. «Y no les digas que dije eso.»' },
        { t: '¿Por qué no me lo dijiste antes?', a: () => '«Te lo escribí en una hoja. La hoja se la comió el gato.» El Licenciado se lame una pata, sin remordimientos.' },
      ],
    },
    relampago: {
      cara: 'luchador', trama: true, si: s => M.llego('portal') && s.dia - s.diaMudanza >= 3 && s.fragmentos.includes(2),
      texto: () => 'Este oro adorna mi cinturón desde que gané la lucha del siglo. No lo vendo. Pero lo apuesto: un volado, a la antigua.',
      ops: () => { const c = escala(1.4), m = barata(i => i.tipo === 'mascara' && !i.falso); return [
        { t: `Echar el volado por ${$(c)}`, si: S().efectivo >= c, no: 'No te alcanza', a: () => {
          if (M.prob(0.5 + Math.min(12, M.hab('suerte')) * 0.035)) return '¡Águila! Relámpago se quita el adorno sin hacer pucheros. ' + fragmento(3);
          paga(c); M.programar('relampago2', 5); return 'Sol. Se lleva tu dinero y tu dignidad. «Vuelvo en unos días por la revancha.»'; } },
        { t: m ? `Cambiárselo por: ${minus(M.nombreObjeto(m))}` : 'Cambiárselo por una máscara auténtica', si: !!m, no: S().inv.some(i => i.tipo === 'mascara' && i.falso) ? 'La que tienes no lo convence' : 'Necesitas una máscara en tu bodega', a: () => { M.quitar(m.id); return 'Se le humedecen los ojos detrás de la máscara. «Era de mi maestro.» ' + fragmento(3); } },
        { t: 'Decirle que hoy no', a: () => { M.programar('relampago2', 5); return '«El miedo es sabio», dice, y sale por la puerta de lado para caber.'; } },
      ]; },
    },
    relampago2: { cara: 'luchador', trama2: true, texto: () => turno('relampago2', ['Vengo por la revancha. O por la primera, si te rajaste.', 'Aquí estoy otra vez. Ahora traje mi propia moneda: a la otra ya se le veía cansancio. ¿Le entras?', 'El oro pesa, ¿sabes? Y pesa más cuando lo apuestas cada cinco días. ¿Volado, o te rajas?']), ops: () => E.relampago.ops() },
    visitaMuerte: {
      cara: 'mictlantecuhtli', dios: '#8e2bd0', trama: true, urge: true, plazo: true, si: s => M.llego('piso30') && s.dia > s.diaMudanza,
      texto: () => `Buenas noches. Vengo a ver cómo está mi garantía. Bonita vista. ¿Aquél es el barrio? Se ve chiquito desde aquí. Nos vemos el día ${D.REGLAS.ultimoDia}. Yo soy muy puntual.`,
      ops: () => { const c = escala(0.05); return [
        { t: `Ofrecerle un café, como tu abuelo (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); flag('cafeMuerte'); return 'Se toma tres tazas. Se le ve el café bajar por las costillas. «Igualito al de aquella noche», dice. Eso va a contar.'; } },
        { t: 'Preguntarle si acepta abonos', a: () => { flag('abonos'); return '«Todos abonan, tarde o temprano.» Se ríe solito, como dominó cayéndose. Al salir, apaga una veladora con los dedos.'; } },
        { t: 'Decirle que se limpie los pies', a: () => { M.cambiarRep(3); return 'Se queda quieto. Se mira los pies. Se los limpia. «Tienes más colmillo que él», admite.'; } },
      ]; },
    },
    nicanor: {
      cara: 'don', trama: true, si: s => M.llego('piso30') && s.dia - s.diaMudanza >= 2 && s.fragmentos.includes(3),
      texto: () => 'Tu abuelo se jugó el barrio en el dominó y lo perdió. Yo mismo lo conté, así que ha de ser cierto. Me quedé con un recuerdo suyo: el último pedazo. Todo tiene precio, ¿verdad?',
      ops: () => { const c = escala(2.2); return [
        { t: `Pagar su precio (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); return 'Cuenta los billetes dos veces, por respeto. ' + fragmento(4); } },
        { t: 'Retarlo al dominó', a: () => { if (M.prob(0.32 + M.hab('percepcion') * 0.05)) return 'Le ahorcas la mula de seises. Silencio. Luego una carcajada. ' + fragmento(4); M.programar('nicanor2', 5); return 'Cierra la partida con una sola ficha. «Igualit[o|a] a tu abuelo, pero más lent[o|a].»'; } },
        { t: 'Que Barraza lo visite con una orden', si: S().rep >= 35, no: 'Necesitas mejor reputación', a: () => { flag('nicanorEnemigo'); return 'Barraza sale con la caja y sin sonreír. Don Nicanor tampoco sonríe. ' + fragmento(4); } },
      ]; },
    },
    nicanor2: { cara: 'don', trama2: true, texto: () => turno('nicanor2', ['Aquí sigo. Y el pedazo también. ¿Ya practicaste?', 'Hoy traje mis propias fichas, para que luego no digas. El pedazo también lo traje. ¿Pagas o juegas?', 'Cada vez que vengo, el gato se me queda viendo. Ha de querer jugar él. ¿Y tú? ¿Pagas o juegas?']), ops: () => E.nicanor.ops() },
    reliquia: {
      cara: 'arqueologa', trama: true, si: s => s.fragmentos.length >= 4 && !s.reliquia,
      texto: () => 'Los cuatro pedazos embonan. Ya se lee completo: «Vale por un barrio. Quien traiga el sello, puede reclamar». Por eso tu abuelo lo repartió: para que no lo reclamara cualquiera. ¿Qué vas a hacer con él?',
      ops: () => [
        { t: S().infinito ? 'Guardarlo junto a su foto' : 'Guardarlo para el día del pago', a: () => { S().reliquia = 'guardada'; return 'Queda en una vitrina, junto a la foto de tu abuelo. El gato no le quita los ojos de encima. Suma $3,000,000 a tu patrimonio.'; } },
        { t: 'Donarlo al museo', a: () => { S().reliquia = 'museo'; M.cambiarRep(60); gente(3, 40); return 'Ponen una placa con el apellido de tu abuelo. ' + (S().infinito ? 'La doctora te deja entrar gratis los domingos, que ya eran gratis.' : 'La doctora promete prestártelo una sola noche: la que más falta te haga.'); } },
        { t: 'Vendérselo a Don Nicanor', a: () => { const v = escala(9); cobra(v); S().reliquia = 'vendida'; M.cambiarRep(-30); return `Te deja ${$(v)} en una maleta que también se vende. La doctora no se despide.`; } },
      ],
    },
    confiesa: { cara: 'don', trama: true },   // cuándo viene, qué dice y qué le contestas están en tramas.js («cambia»)
    anselmo3: {
      cara: 'anselmo', trama: true, plazo: true, si: s => M.llego('piso30') && (puedeBajar() && !!s.enc.vistos.confiesa || s.dia >= D.REGLAS.ultimoDia - 14),
      // lo que dice está en tramas.js («cambia»)
      ops: () => [
        { t: 'Pedirle un consejo', a: () => { flag('consejo'); return '«Primero hazla reír. Luego siéntate. Y no aceptes la primera oferta, ni aunque sea buena.» Te guiña el ojo que le queda.'; } },
        { t: 'Preguntarle si está bien allá', a: () => '«Hay baile los jueves. La música es buena; el piso, no tanto.» Se ríe. «Pero nadie hace el café como Chelo.»' },
      ],
    },

    /* ===== los que no pagan renta: dioses, espantos y demonios =====
       cap: en qué capítulo se aparecen. Antes de eso, ni se les menciona. */
    chaneque: {
      cara: 'chaneque', dios: '#3fbf4a', cap: 1,
      texto: () => veces('chaneque') ? turno('chaneque', ['Ji, ji. Ya vine. Escondí tus llaves, tu pluma y un martes. ¿Traes dulces o te escondo el miércoles?', 'Ji, ji. Hoy no he escondido nada. Todavía. ¿Traes dulces o empiezo por tus zapatos?', 'Ji, ji. Le puse sal a tu azúcar. ¿O fue al revés? ¿Traes dulces, o lo averiguas tú sol[o|a]?'], 1) : 'Ji, ji. No soy un niño: tengo trescientos años y medio. Cuido el monte, pero el monte ya es estacionamiento. ¿Me das dulces o te escondo algo?',
      ops: () => { const c = escala(0.08); return [
        { t: `Darle dulces de tamarindo (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); return 'Se come la bolsa. La bolsa, no los dulces.' + favor('chaneque'); } },
        ...merca('guajolote', 2.4, 'Chifla y sale un guajolote de abajo del mostrador. «Ese no lo escondí yo. Se escondió solo.»'),
        { t: 'Decirle que ya no hay dulces', a: () => M.prob(0.5) ? destrozo('Se ríe en tres tonos y desaparece. Algo se cae en la bodega.') : 'Te esconde la sombra. A la hora te la regresa, doblada.' },
      ]; },
    },
    nahual: {
      cara: 'nahual', dios: '#c8842a', cap: 1,
      texto: () => veces('nahual') ? turno('nahual', ['Buenas. Anoche fui tecolote y hoy amanecí con antojo de ratón. No me haga caso. ¿Qué tiene de nuevo?', 'Buenas. Dispense el pelo en el tapete: ayer me tocó ser borrego y todavía ando tirando. ¿Cómo me ve hoy?', 'Buenas. Hoy vengo de señor completo, hasta con calcetines. Si me rasco la oreja con el pie, usted ni caso.'], 1) : 'Buenas. ¿Me ve algo raro? ¿Las orejas? No, así nací. A veces soy señor, a veces soy coyote, y los jueves soy burro. Ando vendiendo barato.',
      ops: () => { const v = escala(1.1); return [
        ...merca('herradura', 2, '«Es mía. Digo, de cuando fui caballo.» Se soba la pata.'),
        { t: 'Prestarle un espejo y no reírte', a: () => 'Se acomoda las orejas con mucha dignidad. «Gracias. La gente grita antes de saludar.»' + favor('nahual') },
        { t: `Venderlo como burro y que se escape (${$(v)})`, a: () => { cobra(v); M.cambiarRep(-6); return `Lo vendes en ${$(v)}. En la noche regresa muerto de risa y con la mitad de la cerca. Ya todo mundo sospecha.`; } },
      ]; },
    },
    llorona: {
      cara: 'llorona', dios: '#7ac8f0', cap: 2,
      texto: () => !veces('llorona') ? `¡Aaaaay, mis hiiiijos! …Perdón, es la costumbre. ${M.estoy('tlalocan') ? 'Me dijeron que andan por aquí, entre los canales.' : 'Los dejé en la trajinera y ya no vi ni la trajinera.'} ¿No los has visto pasar?` : debe('llorona') ? turno('llorona', ['Aaay… ya no lloro por aquello, ¿eh? Hoy lloro porque se acabó la serie. ¿Tienes un pañuelo?', 'Aaay… mis hijos ya van a la escuela. En kínder, con cuatrocientos años. Hoy lloro de puro gusto. ¿Tienes un pañuelo?', 'Aaay… no te asustes, que hoy no es tristeza: es cebolla. Pero ya que empecé, aprovecho. ¿Tienes un pañuelo?']) : M.estoy('tlalocan') ? turno('llorona', ['Aaay… me dijeron que mis hijos andan por aquí, entre los canales. ¿Me ayudas a buscarlos?', 'Aaay… ya recorrí todos los canales y nada más hallé una chancla. Y ni es mía. ¿Ahora sí me ayudas?', 'Aaay… hoy les grité desde la canoa y nada más me contestaron tres ranas. ¿Me ayudas a buscarlos?'], 1)
        : turno('llorona', ['Aaay… sigo sin encontrarlos. Ya busqué en tres mercados y en la alberca de un hotel. ¿Ahora sí me ayudas?', 'Aaay… hoy pregunté en Objetos Perdidos. Me dieron dos paraguas, pero ningún hijo. ¿Me ayudas a buscarlos?', 'Aaay… pegué su retrato en los postes. Es de hace cuatrocientos años, pero salieron bien. ¿Me ayudas a buscarlos?'], 1),
      ops: () => { const c = escala(0.1); return [
        debe('llorona') ? { t: 'Prestarle el pañuelo', a: () => 'Lo exprime tres veces y te lo regresa doblado. ' + turno('llorona', ['«Ya. Ahora sí puedo empezar la segunda temporada.»', '«Ya. Me voy corriendo, que no han hecho la tarea.»', '«Ya. Qué bonito es llorar nada más porque sí.»']) + favor('llorona') }
          : { t: 'Ayudarla a buscarlos', a: () => (M.estoy('tlalocan') ? 'Estaban atrás de tu chinampa, jugando con los ajolotes, y no querían salir. Llora otra vez, pero de las otras.' : 'Estaban en un canal que no viene en el mapa, jugando con los ajolotes, y no querían salir. «Ahí no se entra sin invitación», te explica. Llora otra vez, pero de las otras.') + favor('llorona') },
        ...merca('rebozollorona', 1.6, '«Llévatelo. Ya pesa mucho de tanta agua.»'),
        { t: `Invitarle un tecito (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); gente(2, 3); return 'Llora bajito, en un rincón, soplándole al té. Tres días se junta la gente a ver qué pasó.'; } },
      ]; },
    },
    charronegro: {
      cara: 'charronegro', dios: '#ff5a1c', cap: 2,
      texto: () => veces('charronegro') ? turno('charronegro', ['Otra vez tú. Me caes bien: casi nadie me saluda dos veces. La bolsa sigue llena. ¿Se te ofrece?', 'Aquí me tienes. Le di la vuelta a la ciudad y casi nadie quiso meter la mano en mi bolsa. Qué gente tan desconfiada. ¿Y tú?', 'Buenas noches. Ya sé, ya sé. Pero la bolsa pesa y mi caballo ya se quejó con el sindicato. ¿Te la dejo tantito?'], 1) : 'Buenas noches. Son las tres de la tarde, ya sé, pero donde yo llego es de noche. Traigo una bolsa de oro que no me cabe. ¿Te la dejo tantito?',
      ops: () => { const v = escala(3); return [
        { t: `Aceptar la bolsa (${$(v)})`, a: () => { cobra(v); M.programar('charro2', 7, { v }); return 'El oro está helado y pesa como culpa. «En siete días paso por algo tuyo. Algo que se note.»'; } },
        ...merca('monedanegra', 1.4, 'La saca de la bota. Todavía echa humito.'),
        { t: 'Decirle que no, con mucha educación', a: () => 'Se quita el sombrero. Adentro del sombrero también es de noche. «Nadie me había dicho que no tan bonito.»' + favor('charronegro') },
      ]; },
    },
    charro2: {
      cara: 'charronegro', dios: '#ff5a1c',
      texto: () => turno('charro2', ['Siete días. Yo soy de palabra. ¿Y tú? Vengo por lo mío.', 'Siete días, ni uno más. Mi caballo ya se sabe el camino. ¿Me tienes lo mío?', 'Otra vez siete días. Qué rápido se van, ¿verdad? Vengo por lo mío.']),
      ops: d => { const c = M.redondear(d.v * 1.5), it = M.libres().filter(i => !i.magia).sort((a, b) => M.valorAparente(b) - M.valorAparente(a))[0]; return [
        ...(it ? [{ t: `Que se lleve lo mejor: ${minus(M.nombreObjeto(it))}`, a: () => { M.quitar(it.id); return 'La guarda en la bolsa sin que haga bulto. «Un gusto, de veras.» El caballo, afuera, no deja huellas.'; } }] : []),
        { t: `Pagarle en efectivo (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); return 'Cuenta sin mirar. «Completo. Qué lástima.» Se nota que de veras le dio lástima.'; } },
        { t: 'Esconderte abajo del mostrador', a: () => { const p = paga(Math.round(S().efectivo * 0.35)); M.cambiarRep(-3); return `Se agacha y te saluda ahí abajo. ${p ? `Se lleva un tercio de la caja (${$(p)}), «por la molestia de agacharme».` : 'Se asoma a tu caja, no ve nada y hasta pena le da.'}`; } },
      ]; },
    },
    luzbel: {
      cara: 'luzbel', dios: '#ff2a2a', cap: 2,
      texto: () => veces('luzbel') ? turno('luzbel', ['¡Yo otra vez! La pastorela se canceló por lluvia. Ya que estoy aquí: ¿un duelo, o firmamos algo rapidito?', 'Pasaba por aquí. Bueno, por abajo. ¿Un duelo de albures, o una firmita? Ya traigo la pluma destapada.', 'Hoy nadie me ha dicho que sí. Ni en el banco, y eso que ahí me quieren. ¿Un duelo, o me firmas algo?'], 1) : '¡Alma perdida! …No, así no va. Perdón, vengo de ensayar la pastorela. ¿No te interesaría firmar aquí? Es un formulario de nada. Ni lo leas.',
      ops: () => { const g = 0.36 + M.hab('carisma') * 0.05, v = escala(2.2); return [
        { t: 'Retarlo a un duelo de albures', a: () => { if (!M.prob(g)) { M.cambiarRep(-2); const c = escala(0.4); paga(c); return `Te contesta con uno de 1743 que sigue fresquecito. Pierdes ${$(c)} y no entiendes el chiste hasta la noche.`; } return 'Se le atora la lengua, que además es de dos puntas. Le aplauden hasta los que iban pasando.' + favor('luzbel'); } },
        ...merca('violindiablo', 1.8, '«Te lo dejo barato, que es de segunda. De segunda condena.»'),
        { t: `Firmar sin leer (${$(v)})`, a: () => { cobra(v); M.cambiarRep(-14); return `Te da ${$(v)}. Lo que firmaste decía: ` + turno('luzbel', ['«Voy a hablar mal de mí mism[o|a] en todo el barrio». Y lo haces, dormid[o|a].', '«Le cedo mi buena fama a quien la necesite». En la tarde, un ratero pasa a darte las gracias.', '«Todo lo que hoy salga mal es culpa mía». Al rato se tapa un caño, y ya saben a quién reclamarle.']); } },
      ]; },
    },
    tlaloc: {
      cara: 'tlaloc', dios: '#2f86dc', cap: 3,
      texto: () => !veces('tlaloc') ? 'Se me perdió un rayo. Así de grande, amarillo, quema tantito. Lo traía cuando pasé por aquí y ahora nada más truena sin alumbrar. Qué vergüenza.' : debe('tlaloc') ? turno('tlaloc', M.estoy('tlalocan') ? ['Vengo a ver cómo te trata mi casa. ¿Goteras? No, hombre: eso es el clima.', 'Hoy se despejó dos minutos y todos se asustaron. Ya lo arreglé. ¿Cómo va el negocio?'] : ['Vengo a avisar que hoy llueve. Mañana también. Pasado, granizo. No es personal: es el Periférico.', 'Traigo la agenda llena: dos bodas al aire libre y un desfile. Yo no escojo. Yo nada más llego.', 'Vengo de llenar una presa. Me pidieron tantita agua y se me fue la mano. ¿Me dejas escurrirme aquí?']) : turno('tlaloc', ['Sigo sin mi rayo. Ya troné en cuatro colonias y nada más hago el ridículo. ¿De veras no lo has visto?', 'Vengo otra vez por lo de mi rayo. Ya hasta pegué carteles: «Se busca. Amarillo. Quema tantito». ¿Buscamos bien?', 'Ayer quise lucirme y me salió puro ruido, como camión del gas. Así no se puede. ¿Me ayudas a buscar mi rayo?'], 1),
      ops: () => { const c = escala(0.18); return [
        debe('tlaloc') ? { t: 'Acercarle una silla, para que llueva sentado', a: () => 'Llueve parejito, sin granizo y sin viento, y todo mundo se mete a tu tienda. «Así da gusto», dice.' + favor('tlaloc') }
          : { t: 'Buscarlo abajo del refrigerador', a: () => { gente(3, 2); return 'Ahí estaba, con una canica y tres pesos. Tláloc truena de gusto: se suelta el aguacero y todo mundo se mete a tu tienda.' + favor('tlaloc'); } },
        f('paraguas') ? { t: 'Preguntarle por su paraguas', a: () => { M.cambiarRep(1); return '«Lo traigo a todos lados, para no mojarme», te dice, empapado. Lo abre. Llueve nada más abajo del paraguas.'; } }
          : { t: `Ofrecerle un paraguas (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); flag('paraguas'); M.cambiarRep(4); return 'Lo abre, lo mira por debajo y se ríe hasta que se le moja el bigote. «Nadie me había regalado un paraguas. A mí.» Se lo lleva puesto.' + (debe('tlaloc') ? '' : favor('tlaloc')); } },
        { t: 'Reclamarle por la gotera', a: () => M.prob(0.5) ? 'Mira el techo. El techo se arregla solo, del susto.' : destrozo('Te contesta con otra gotera, justo encima de la mercancía.') },
      ]; },
    },
    xochiquetzal: {
      cara: 'xochiquetzal', dios: '#ff4a9a', cap: 3,
      texto: () => !veces('xochiquetzal') ? `Qué lugar tan triste, criatura. Mucho fierro y ni una flor.${M.tienda().calle ? ' Y eso que afuera hay macetas.' : M.estoy('sol') ? ' Y eso que aquí sol no falta.' : ''} Yo inventé las flores, el bordado y las ganas de bailar. ¿Tienes algo hecho con las manos?` : debe('xochiquetzal') ? turno('xochiquetzal', ['Volví. Desde la otra vez huele a flor en {toda la cuadra}, ¿a poco no? Hoy vengo a ver cosas hechas a mano. Las otras me aburren.', 'Pasaba por aquí y las mariposas se metieron solas. Eso es buena señal, criatura. ¿Qué tienes hoy hecho a mano?', 'Vengo de una boda, criatura: bordé el vestido, puse las flores y bailé con el novio, con la novia y con el mesero. ¿Tienes algo hecho a mano?']) : turno('xochiquetzal', [M.estoy('sol') ? 'Vengo de regar mi jardín, criatura, y el único puesto sin una flor es el tuyo. ¿Ya tienes algo hecho con las manos, o puras cosas que se enchufan?' : 'Volví, y aquí sigue sin haber una flor. ¿Ya tienes algo hecho con las manos, o puras cosas que se enchufan?', 'Las mariposas no quieren entrar, criatura. Dicen que aquí huele a cable. ¿De veras no tienes nada hecho a mano?', 'Te traje una semilla, a ver si así. Ponla en agua y platícale bonito. ¿Y lo hecho a mano, criatura, ya apareció?', 'Le pregunté a una abeja por tu puesto, criatura, y me dijo que aquí ni de paso. ¿Ya tienes algo hecho con las manos?', 'Soñé que aquí había un sarape, una máscara y una maceta. Vine corriendo, criatura, y mira nada más. ¿De veras no hay nada hecho a mano?'], 1),
      ops: () => { const it = mejor('arte'); return [
        { t: it ? `Regalarle: ${minus(M.nombreObjeto(it))}` : 'Regalarle algo de arte popular', si: !!it, no: 'No tienes nada de arte', a: () => { M.quitar(it.id); const l = M.libres().filter(i => i.estado < 4 && !i.magia).slice(0, 3); l.forEach(i => { i.estado = 4; }); return `Lo abraza y florece.${l.length ? ` También florecen ${l.length === 1 ? 'una pieza' : l.length + ' piezas'} de tu bodega: quedan de paquete.` : ''}` + favor('xochiquetzal'); } },
        ...merca('cempasuchil', 2.2, 'Se quita la flor del pelo. Le sale otra.'),
        { t: 'Decirle que las flores se marchitan', a: () => { M.cambiarRep(-2); return '«Las tuyas», contesta. Las mariposas te dan la espalda una por una.'; } },
      ]; },
    },
    ehecatl: {
      cara: 'ehecatl', dios: '#7ad0ff', cap: 3,
      texto: () => veces('ehecatl') ? turno('ehecatl', ['¡Fiuuu! Traje aire de Veracruz, de Pachuca y de una tía que ronca. ¿Dónde te lo dejo?', '¡Fiuuu! ¡Cierra, cierra, que se mete el aire! Ah, no: soy yo. ¿Qué te barro hoy?', '¡Fiuuu! Perdón, vengo corriendo: ya viene la lluvia y yo tengo que barrer primero. ¿Por dónde empiezo?', '¡Fiuuu! Vengo de secar ropa en cuatro azoteas. Se me voló una sábana: si la ves, es de Doña Tuper. ¿Qué te barro?', '¡Fiuuu! Hoy me tocaron papalotes: treinta y dos niños, y ni uno me dio las gracias. Tú sí me vas a dar trabajo, ¿verdad?'], 1) : '¡FIUUUU! Perdón por la puerta. Y por las otras tres puertas. Soy Ehécatl: barro el camino para que llegue la lluvia. Aquí hay mucho polvo que barrer, ¿eh?',
      ops: () => { const l = M.libres().filter(i => !i.magia && !i.falsoSabido), it = l.length ? l.sort((a, b) => M.valorAparente(a) - M.valorAparente(b))[l.length >> 1] : null, v = it ? M.redondear(M.valorAparente(it) * 1.35) : 0; return [
        { t: 'Abrirle todo de par en par', a: () => { gente(3, 2); return `Se lleva los recibos viejos, dos deudas chiquitas y ${M.estoy('sol') ? 'el casco de un guerrero' : 'el sombrero de un vecino'}. La gente entra a refugiarse.` + favor('ehecatl'); } },
        ...merca('joyel', 2.2, 'Se lo desprende del pecho. Suena a mar.'),
        { t: it ? `Que el viento venda: ${minus(M.nombreObjeto(it))} (${$(v)})` : 'Que el viento te venda algo', si: !!it, no: 'No tienes qué vender', a: () => { cobra(v); M.quitar(it.id); M.anotaVenta(it, v); return `Sale volando por la puerta. Un minuto después entran, también volando, ${$(v)}. En billetes chicos.`; } },
      ]; },
    },
    quetzalcoatl: {
      cara: 'quetzalcoatl', dios: '#12a070', cap: 3,
      texto: () => !veces('quetzalcoatl') ? 'Dije que iba a volver, ¿no? Pues volví. Nadie me fue a recibir a la terminal. Yo les di el maíz, el cacao y el calendario. ¿Y qué me gané? Un andador con mi nombre.' : debe('quetzalcoatl') ? turno('quetzalcoatl', [`${M.estoy('sol') ? 'Desde acá arriba el fútbol sssse ve completito.' : 'Ssssigo aquí. Me quedé a ver el fútbol.'} ¿Quieres otra lección, o prefieres chocolate?`, 'Me hicieron una estatua nueva y salí con cara de lagartija. Necesssito un chocolate. ¿O prefieres otra lección?', 'Vengo a pagarte una visita que no me has hecho. Asssí de atento soy. ¿Lección, o chocolate?'])
        : turno('quetzalcoatl', M.estoy('sol') ? ['Aquí no tengo que volver: aquí vivo. Y ni asssí me fueron a recibir. Tú tampoco, ¿verdad?', 'Pasé tres veces enfrente de tu puesto, despacito, a ver si alguien me saludaba. Nada. Ni asssí.', 'Hoy puse un letrero: «Bienvenido, Quetzalcóatl». Lo puse yo. Yo mismo me recibí. Fue muy emotivo.', 'Mandé hacer tarjetas: «Quetzalcóatl. Ya volvió». Llevo repartidasss dos. Esta es la tercera. Guárdala.']
          : ['Volví otra vez. Y otra vez nadie fue a la terminal. Ya ni aviso: llego, espero tantito y me regreso.', 'Volví. Ya sé que lo digo mucho, pero es lo que mejor me sssale. La terminal, vacía, para variar.', 'Volví. Esta vez sí había alguien en la terminal, con un letrero. Esperaba a un licenciado. Lo acompañé de todossss modos.', 'Volví en camión de segunda, con un guajolote en las piernasss. Nadie me reconoció. El guajolote, tantito.'], 1),
      ops: () => { const k = Object.keys(S().hab).sort((a, b) => S().hab[a] - S().hab[b])[0]; return [
        debe('quetzalcoatl') ? { t: 'Tomarte un chocolate con él', a: () => 'Lo bate con la cola. Se le va el partido y ni cuenta se da. «Esssto sí lo hicimos bien.»' + favor('quetzalcoatl') }
          : { t: 'Decirle que tú sí lo esperabas', a: () => 'Se le esponjan todas las plumas. «¿De verassss?» Te cuenta su versión de la historia, que dura cuatro horas y es mejor que la de los libros.' + favor('quetzalcoatl') },
        ...merca('olla', 2.2, '«El cacao me lo robé yo, pero para ustedes.»'),
        { t: `Pedirle una lección (${D.HABILIDADES[k].n})`, si: S().hab[k] < D.REGLAS.maxHab && !f('leccion' + veces('quetzalcoatl')), no: 'Ya sabes todo', a: () => { flag('leccion' + veces('quetzalcoatl')); S().hab[k]++; return `Te mira fijo, sin parpadear, porque no tiene párpados. Cuando reaccionas, ya sabes más: subes un punto de ${D.HABILIDADES[k].n.toLowerCase()}.`; } },
      ]; },
    },
    mictecacihuatl: {
      cara: 'mictecacihuatl', dios: '#e5127a', cap: 4,
      texto: () => !veces('mictecacihuatl') ? 'Buenas. Soy la esposa. Sí, de él. Cuido los huesos y organizo la fiesta de noviembre, que alguien tiene que hacerlo. Me contaron que le debes un barrio a mi marido.' : debe('mictecacihuatl') ? S().infinito ? 'Vengo a cambiarle las flores a tu altar, criatura. Mi marido anda queriendo contar chistes en la cena. Pásame uno bueno, por lo que más quieras.' : turno('mictecacihuatl', ['Vengo a cambiarle las flores a tu altar, criatura. Y a preguntarte si ya ensayaste tu chiste. Lo vas a necesitar.', 'Tu altar huele hasta allá abajo, criatura, y ya hay quien baja el volumen del radio para olerlo mejor. ¿Cómo va ese chiste?']) : turno('mictecacihuatl', ['Otra vez yo, criatura. Sigo sin ver un altar por aquí. Tu abuelo no pide mucho: unas flores, una foto y que no le falte café.', 'Pasé a ver si ya estaba el altar de tu abuelo. No. Bueno: yo traigo las flores, criatura, y tú pones la mesa. ¿Sí?', 'Vengo de medir el rincón, criatura. Sí cabe un altar. Caben dos, pero con uno me conformo. ¿Ahora sí?'], 1),
      ops: () => { const c = escala(0.3), m = S().inv.find(i => M.maldito(i) && !i.empeno && !i.trabajo); return [
        debe('mictecacihuatl') ? { t: 'Contarle el chiste, para ensayar', a: () => 'Se queda seria. Luego se le cae la quijada, y ella atrás de la quijada. ' + (S().infinito ? '«Ese se lo cuento yo primero», dice.' : '«Con ese, a mi marido lo tumbas de la silla.»') + favor('mictecacihuatl') }
          : { t: `Ponerle un altar a tu abuelo (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); flag('chiste'); return 'Papel picado, pan, sal y la foto de tu abuelo. Se le ilumina la calavera. «A mi marido no le llores: hazlo reír. Lleva quinientos años sin un chiste nuevo.»' + favor('mictecacihuatl'); } },
        ...(m ? [{ t: `Que le quite lo maldito: ${minus(M.nombreObjeto(m))}`, a: () => { M.limpiar(m.id, true); return 'Le sopla encima, como a sopa caliente. Algo sale corriendo de adentro y pide perdón.'; } }] : []),
        { t: 'Preguntarle por tu abuelo', a: () => { flag('consejo'); return '«Baila muy bien. Y no ha dejado de presumirte.» Te deja una silla apartada en primera fila, para dentro de muchísimos años.'; } },
      ]; },
    },
    huitzilopochtli: {
      cara: 'huitzilopochtli', dios: '#1fc0a0', cap: 4,
      texto: () => !veces('huitzilopochtli') ? '¡AQUÍ! ¡Aquí hay un águila sobre un nop… ah, no, es un calendario de carnicería! ¡Da igual! ¡Soy Huitzilopochtli y hoy no ha salido el Sol porque no he desayunado!' : f('vencidas') && veces('huitzilopochtli') % 2 ? '¡TÚ! ¡Me acuerdo de ese codo! ¡Exijo la revancha! ¡Hoy sí traigo el brazo bueno! ¡Y hambre!'
        : turno('huitzilopochtli', M.estoy('sol') ? ['¡OTRA VEZ YO! ¡Aquí nunca se nubla y yo nunca me lleno! ¿Qué hay de desayunar?', '¡BUENOS DÍAS! ¡Aquí todo el día es de día, así que todo el día se desayuna! ¿QUÉ HAY?', '¡VENGO DE DARLE UNA VUELTA AL SOL! ¡Bueno, media, porque me dio hambre! ¿QUÉ HAY DE DESAYUNAR?', '¡ACABO DE DESAYUNAR! ¡Pero eso fue en mi casa! ¡En la tuya todavía no! ¿QUÉ HAY?', '¡MIS GUERREROS DICEN QUE ME CALME! ¡Les dije que después del desayuno! ¿QUÉ HAY DE DESAYUNAR?']
          : ['¡OTRA VEZ YO! ¡Mira qué nublado está! ¿Sabes por qué? ¡Porque tampoco hoy he desayunado!', '¡BUENOS DÍAS! ¡O TARDES! ¡Con la panza vacía no distingo! ¿QUÉ HAY DE DESAYUNAR?', '¡DESDE LAS CINCO ANDO DESPIERTO! ¡Ya peleé con la Luna, y en ayunas! ¿QUÉ HAY DE DESAYUNAR?', '¡VENGO VOLANDO DESDE EL TEMPLO MAYOR! ¡Está aquí a un ladito, pero volando cansa más! ¿QUÉ HAY DE DESAYUNAR?', '¡TU RELOJ ESTÁ MAL! ¡Dice las cinco! ¡Para mí siempre es la hora del desayuno! ¿QUÉ HAY?'], 1),
      ops: () => { const c = escala(0.09), g = 0.34 + (guardia() ? 0.2 : 0) + M.hab('suerte') * 0.02; return [
        { t: `Invitarle el desayuno (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); return `Chilaquiles, concha y jugo. ${M.estoy('sol') ? 'El Sol brilla tantito más, y eso que ya era mucho.' : 'Sale el Sol.'} Allá abajo la gente aplaude sin saber por qué.` + favor('huitzilopochtli'); } },
        ...merca('tambor', 2.3, '«¡Tócalo antes de negociar! ¡O durante! ¡O después, si sobrevives!»'),
        { t: 'Jugarle unas vencidas', a: () => { flag('vencidas'); if (M.prob(g)) { M.cambiarRep(8); return `${guardia() ? M.suj(guardia().nombre) + ' te detiene el codo y g' : 'G'}anas por medio segundo. El colibrí te levanta el brazo frente a todos.`; } return destrozo('Pierdes tú, pierde el mostrador y pierde la pared.'); } },
      ]; },
    },
    xolotl: {
      cara: 'xolotl', dios: '#e08a3a', cap: 4,
      texto: () => veces('xolotl') ? turno('xolotl', ['Guau. Digo: buenas. Hoy no traigo a nadie: es mi día libre. ¿Hay panza que rascar? La mía.', 'Guau. Perdón por el tapete: le di tres vueltas antes de echarme. ¿Estorbo? Ya sé que estorbo. ¿Me rasca?', 'Guau. Disculpe: pasó un gato y perdí la compostura. ¿En qué íbamos? Ah, sí: en mi panza. ¿Me rasca?'], 1) : 'Guau. Buenas. Soy Xólotl: ayudo a la gente a cruzar el río cuando ya se fue. Usted no, tranquil[o|a]. Vengo a dejar un recordatorio de pago… y a ver si hay huesito.',
      ops: () => { const c = escala(0.06); return [
        { t: 'Rascarle la panza', a: () => 'Mueve la pata. Mueve las dos. Tiembla el local. «Usted cruza gratis», dice con la lengua de fuera.' + favor('xolotl') },
        ...merca('flauta', 2, '«La iba a enterrar, pero desafina hasta abajo de la tierra.»'),
        { t: `Darle un hueso de res (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); return 'Lo entierra en tu maceta y, al escarbar, encuentra algo. ' + regalo({ rarMin: 1, seguro: true }); } },
      ]; },
    },
    tezcatlipoca: {
      cara: 'tezcatlipoca', dios: '#ffb020', cap: 4,
      texto: () => veces('tezcatlipoca') ? turno('tezcatlipoca', ['Ya sé qué vas a elegir. Lo vi en el espejo. Elige otra cosa, a ver si me sorprendes.', 'Te veías mejor hace rato, en el vidrio de la puerta. ¿Qué me vas a contar hoy? Ya lo sé, pero cuéntamelo.', 'Hoy amaneciste del lado equivocado del espejo. No te apures: casi nadie se da cuenta. ¿Qué me vas a pedir?'], 1) : 'No te asustes: soy el que está atrás de tu reflejo. Tezcatlipoca, el espejo que humea. Yo veo lo que escondes, lo que te esconden y lo que hay en la bolsa de tu clienta de ayer.',
      ops: () => { const n = S().inv.length; return [
        { t: 'Pedirle que revise tu bodega', si: n > 0, no: 'Tu bodega está vacía', a: () => { let x = 0; S().inv.forEach(i => { if (i.falso && !i.falsoSabido) { i.falsoSabido = true; S().stats.falsosVistos++; x++; } if (i.robado && !i.robadoSabido) { i.robadoSabido = true; x++; } if (!i.falso && !i.replica) i.autentico = true; if (i.poder) i.poderSabido = true; i.valorSabido = true; }); return `Sopla el espejo y toda tu mercancía dice la verdad: ya sabes cuánto vale cada pieza${x ? ` y encontraste ${x === 1 ? 'una tramposa' : x + ' tramposas'}` : ''}.`; } },
        ...merca('espejo', 2.6, '«Cuídalo. Si se empaña, soy yo.»'),
        { t: 'Contarle un secreto tuyo', a: () => { M.cambiarRep(-1); return '«Ese ya lo sabía. Pero nadie me lo cuenta: todos esperan a que lo adivine.»' + favor('tezcatlipoca'); } },
      ]; },
    },

    /* ===== consecuencias ===== */
    reclamo: {
      cara: d => M.cliente(d.cliente)?.cara || 'turista', variante: d => M.cliente(d.cliente)?.variante || 0,
      texto: d => { const o = `«${d.objeto}»`, l = d.embrujo ? [`¡Esto que me vendiste camina de noche! ${o}… ¡y anoche me pidió agua!`, `¡Esto me habla en la madrugada, y encima tiene razón! ${o}… ¡cómo no!`, `Desde que esto llegó a la casa, el perro ya no entra. ${o}… ¡y con inquilino!`, `Esto me movió los muebles. Quedaron mejor, pero ese no es el punto. ${o}…`]
        : [`¡Esto que me vendiste es una vacilada! ${o}… ¡cómo no!`, `Llevé esto con un perito y todavía se está riendo. ${o}… ¡cómo no!`, `Le pasé un trapo y se le borró lo antiguo. ${o}, me dijiste.`, `Por abajo todavía trae la etiqueta del tianguis. ${o}, ¿verdad?`, `¿${o}? ¡Mis narices! Esto lo hicieron el martes.`, `Vengo con esto, con mi coraje y con mi prima, que sí sabe. ${o}… ¡de mentiritas!`];
        return l[(S().dia + Math.round(d.precio)) % l.length] + ' Quiero mi dinero.'; },   // sale del día y del precio: al recargar dice lo mismo
      ops: d => { const c = M.cliente(d.cliente); return [
        { t: `Devolverle ${$(d.precio)}`, si: S().efectivo >= d.precio, no: 'No te alcanza', a: () => { paga(d.precio); M.cambiarRep(2); if (c) M.relacion(c, 0, 'bien'); return M.elegir(['Se va refunfuñando, pero le dirá a los demás que respondiste.', 'Cuenta los billetes dos veces. Luego te da la mano, y esa no la cuenta.', '«Así sí», dice. Y en {la esquina} ya está hablando bien de ti.']); } },
        { t: d.embrujo ? 'Explicarle que eso es compañía gratis' : 'Convencerle de que es «edición especial»', a: () => { if (M.prob(0.15 + M.hab('carisma') * 0.06)) return M.elegir(['Nadie sabe cómo, pero sale con orgullo de su compra.', 'Lo piensa, sonríe y pregunta si van a sacar otra edición.']); M.cambiarRep(-9); if (c) M.relacion(c, -2, 'falso'); return M.elegir(['No se lo traga. Se lo platica hasta al que ni preguntó.', 'Te oye hasta el final, asiente… y sale a contárselo a todos.', '«Especial, mis narices.» Para la tarde ya lo sabe hasta el perro.']); } },
        { t: 'Señalar el letrero de «no hay devoluciones»', a: () => { M.cambiarRep(-7); if (c) M.relacion(c, -3, 'falso'); return M.elegir(['Se va pisando fuerte. El papel picado se queda temblando.', 'Lee el letrero dos veces. Luego te lee a ti, y no le gusta ninguno de los dos.', 'Se va sin decir nada. Eso sí: lo dice en todos lados.', 'Le toma foto al letrero. Esa foto va a dar muchas vueltas.']); } },
      ]; },
    },
    cateo: {
      cara: 'policia',
      texto: () => turno('cateo', ['Recibimos un reporte de mercancía robada. ¿Me permite ver su bodega?', 'Otro reporte, y otra vez con su domicilio. O alguien no l[o|a] quiere, o usted no escarmienta. ¿Me permite la bodega?', 'Ya me sé de memoria el camino a su bodega. No es un cumplido. Hay otro reporte. ¿Me permite?', 'Otro reporte de mercancía robada. La voz era la misma de siempre y colgó rapidito. ¿Me permite la bodega?', 'Ya tuve que comprar zapatos, de tanto venir a su bodega. Hay otro reporte. ¿Me permite?']),
      ops: () => { const rob = S().inv.filter(i => i.robado); const c = escala(0.6); return [
        { t: 'Abrirle la bodega', a: () => { if (!rob.length) { M.cambiarRep(4); return turno('cateo', ['No encuentra nada. Se disculpa y hasta compra un llavero imaginario.', 'Revisa hasta abajo del gato. Nada. «Buen trabajo», dice, y no queda claro si te habla a ti o al gato.', 'Sale con telarañas en la gorra y sin nada en las manos. «Está más limpia que la comandancia», admite.']); }
          rob.forEach(i => M.quitar(i.id)); const p = paga(Math.min(S().efectivo, c)); M.cambiarRep(-8); return `Decomisa lo robado (${nombra(rob)}) y te multa${p ? ` con ${$(p)}` : ', aunque no traigas ni un peso'}.`; } },
        { t: 'Entregar tú lo robado', si: rob.length > 0 && rob.some(i => i.robadoSabido), no: rob.length ? 'No sabes cuál es' : 'No tienes nada robado', a: () => { rob.forEach(i => M.quitar(i.id)); M.cambiarRep(8); return `Le entregas ${nombra(rob)}. Barraza anota tu nombre en la libreta buena.`; } },
        { t: 'Distraerlo con café y chisme', a: () => { if (M.prob(0.25 + M.hab('carisma') * 0.05)) return 'El café ni lo toca, pero el chisme se lo acaba. Una hora después ya no recuerda a qué venía.'; rob.forEach(i => M.quitar(i.id)); const p = paga(Math.min(S().efectivo, M.redondear(c * 1.8))); M.cambiarRep(-12); return `No toma café. ${rob.length ? `Se lleva lo robado (${nombra(rob)}) y duplica la multa` : 'No encuentra nada, pero te multa por el intento'}${p ? `: ${$(p)}` : ', aunque no traigas ni un peso'}.`; } },
      ]; },
    },

    /* ===== visitas del barrio ===== */
    proteccion: {
      cara: 'don', cada: 24, si: s => s.dia >= 9 && !s.reliquia,
      texto: () => segun('proteccion', 'Bonito negocio. Sería una pena que le pasara algo. Yo vendo tranquilidad, por semana.', 'Cómo has crecido desde la última vez. Ya casi me da pena cobrarte. Casi. Sigo vendiendo tranquilidad, por semana.', 'Vuelvo a lo mismo: a mi edad ya no se inventan negocios nuevos. ¿Cuánto vale para ti dormir tranquil[o|a]?'),
      ops: () => { const c = Math.max(60, M.redondear(M.tienda().renta * 0.6)); return [
        { t: `Pagar la tranquilidad (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.cambiarRep(-2); return segun('proteccion', 'Sonríe con un solo lado de la cara. «Un gusto hacer negocios.»', 'Ni cuenta los billetes. «Contigo da gusto: ni recibo pides.»'); } },
        { t: 'Que lo atienda tu cadenero', si: !!guardia(), no: 'Necesitas un cadenero', a: () => { if (M.prob(0.45 + guardia().est * 0.17)) { M.cambiarRep(3); return `${M.suj(guardia().nombre)} abre la puerta. Hacia afuera. Don Nicanor entiende.`; } return destrozo('Tu gente hizo lo que pudo.'); } },
        { t: 'Llamar a Barraza', si: S().rep >= 25, no: 'Necesitas mejor reputación', a: () => { M.cambiarRep(4); return segun('proteccion', 'Barraza pone a dos policías en tu entrada todo el día. Don Nicanor pasa de largo.', 'Llega Barraza en persona y se sienta junto a la caja. Don Nicanor se acuerda de que tenía otra cita.'); } },
        { t: 'Decirle que no', a: () => M.prob(0.4) ? segun('proteccion', 'Te mira largo rato. «Tienes el carácter de tu abuelo.» Y se va.', '«Está bien», dice, muy despacio. Se va sin azotar la puerta, que es peor. Pero no pasa nada.') : destrozo(segun('proteccion', 'Esa noche se oye un trancazo.', 'En la madrugada se oye un ladrillo que no venía de ningún lado.')) },
      ]; },
    },
    lote: {
      cara: 'nervioso', cada: 26, si: s => s.dia >= 6,
      texto: () => segun('lote', 'Traigo tres cositas en una bolsa. No preguntes de quién es la bolsa.', 'Otra bolsa, otras tres cositas. Ahora la bolsa sí es mía. Lo de adentro, quién sabe.', 'Tres piezas, baratas y sin preguntas. ¿Que por qué sudo? Porque vengo corriendo. ¿Que de quién? Dijimos que sin preguntas.'),
      ops: () => { const c = escala(0.8); return [
        { t: `Comprar la bolsa (${$(c)})`, si: S().efectivo >= c && M.espacio() >= 3, no: M.espacio() < 3 ? 'Necesitas 3 espacios' : 'No te alcanza', a: () => {
          paga(c); const n = []; for (let i = 0; i < 3; i++) { const it = M.genObjeto({ robado: true, pFalso: 0.2 }); it.robadoSabido = true; it.costo = Math.round(c / 3); meter(it); n.push(M.nombreObjeto(it)); }
          M.cambiarRep(-4); return `Adentro había: ${n.join(', ')}. Todo robado: véndelo pronto.`; } },
        { t: 'Reportarlo', a: () => { M.cambiarRep(6); return segun('lote', 'Corre tan rápido que deja la bolsa. Estaba llena de periódico.', 'Oye la palabra «Barraza» y sale sin abrir la puerta. La bolsa traía una piedra, para que pesara.'); } },
        { t: 'Hoy no, Güero', a: () => segun('lote', '«Tú te lo pierdes.» Se tropieza al salir, con todo y bolsa.', '«Bueno, pero tú no me viste, ¿eh?» Se pone unos lentes oscuros y choca con la puerta.') },
      ]; },
    },
    serenata: {
      cara: 'mariachi', cada: 34, si: s => s.dia >= 4,
      texto: () => segun('serenata', '[Compadre|Comadre], tengo serenata a las ocho y el trompetista se casó ayer. Con la muchacha de la serenata. Ayúdeme.', '[Compadre|Comadre], hoy le canto a una señora que ya me corrió dos veces con la escoba. Dicen que a la tercera se ablanda. Y yo, sin para el taxi. Ayúdeme.', '[Compadre|Comadre], el trompetista sigue de luna de miel y al del guitarrón ya le dio envidia. Nada más quedo yo, pero canto por cuatro. ¿Me echa la mano?'),
      ops: () => { const c = escala(0.16), v = escala(0.05); return [
        { t: `Pagarle para que cante aquí afuera (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); gente(2, 3); return segun('serenata', 'Se avienta cuatro de las que duelen. Llora él, lloran los que iban pasando y tres días llega más gente.', 'Le pagas una y canta nueve. A la quinta ya todos están abrazados, y tres días vuelven a preguntar a qué hora sigue.'); } },
        { t: `Prestarle para el taxi (${$(v)})`, si: S().efectivo >= v, no: 'No te alcanza', a: () => { paga(v); if (M.prob(0.55)) { cobra(v * 3); return `Regresa a medianoche, ronco y feliz. La suegra pagó la serenata: te da ${$(v * 3)}.`; } return `Se fue en micro y se quedó con ${$(v)}. Dejó dicho que canta en tu velorio.`; } },
        { t: 'Aplaudirle y ya', a: () => { M.cambiarRep(1); return segun('serenata', 'Hace una caravana tan honda que barre el piso con el sombrero.', 'Te dedica un falsete que dura lo que tarda en hervir el café. El gato le contesta en el mismo tono.'); } },
      ]; },
    },
    franela: {
      cara: 'vieneviene', cada: 28, calle: true, si: s => s.dia >= 3 && s.hist.cap < 4,
      texto: () => segun('franela', 'Viene, viene, viene… ¡ahí! Le cuidé la entrada toda la mañana, jef[e|a]. Lo que sea su voluntad.', 'Quiébrele, quiébrele… ¡ahí quedó! Aquí sigo, cuidándole la entrada, jef[e|a]. Hoy tampoco se la robaron. Lo que guste cooperar.', 'Hoy espanté a dos que se querían estacionar en su puerta, jef[e|a]. Y uno traía grúa. Lo que sea su voluntad.'),
      ops: () => { const c = escala(0.04); return [
        { t: `Darle su propina (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.cambiarRep(2); gente(1, 2); return segun('franela', 'Aparta la banqueta con dos cubetas y una silla. Dos días estaciona gente frente a tu puerta.', 'Silba, brinca y manotea como director de orquesta. Dos días, todos los coches van a dar a tu puerta.'); } },
        { t: 'Decirle que no tienes coche', a: () => segun('franela', '«Pues se lo cuidé igual, jef[e|a]. ¿A poco se lo robaron?» No hay cómo ganarle.', 'Le da una pasadita de franela al aire, justo donde iría tu coche. «Ahí quedó, jef[e|a]. Rechinando de limpio.»') },
        { t: 'Pagarle con un vale', a: () => { M.cambiarRep(-2); return segun('franela', 'Lee el vale, lo dobla y lo guarda. Mañana, tu entrada amanece con una cubeta en medio.', '«¿Y esto en qué banco se cobra?» Lo pega en el poste, con tu nombre en grande. Lo lee la cuadra completa.'); } },
      ]; },
    },
    limpia: {
      cara: 'bruja', cada: 24, si: s => s.dia >= 6,
      texto: () => S().inv.some(M.maldito) ? segun('limpia', 'Uy, uy, uy. Desde allá afuera se siente. Algo de lo que guardas ahí atrás te está mirando feo. Con ruda, un huevo y tantita fe, se le baja.', 'Otra vez se siente desde la puerta. Algo de lo que guardas ahí atrás anda de malas. Hoy traje doble ruda y un huevo de rancho, que ese no se espanta.', 'No me digas nada, ya vi: se te volvió a meter algo ahí atrás, y anda de mal humor. Préstame una silla y que nadie se ría.')
        : segun('limpia', 'Traes una envidia atorada, mira, entre la cartera y el hombro. Con un huevo y tantita ruda sale. Con dos huevos, desayunamos.', 'Anoche te soñé con una nube encima de la cabeza. Chiquita, pero con rayos. Eso se quita con ruda y un huevo, antes de que crezca.', 'A ver, voltéate. Ya decía yo: te volvió a salir la envidia, ahora del lado derecho. Y es de la fina, de la que dan los parientes.'),
      ops: () => { const c = escala(0.22), m = S().inv.find(i => M.maldito(i) && !i.empeno && !i.trabajo), cl = m ? M.redondear(M.costoLimpia(m) * 0.7) : 0; return [
        ...(m ? [{ t: `Limpiar lo maldito: ${minus(M.nombreObjeto(m))} (${$(cl)})`, si: S().efectivo >= cl, no: 'No te alcanza', a: () => { paga(cl); M.limpiar(m.id, true); return 'El huevo sale negro, cuadrado y ofendido. La pieza suspira. Ya no hace maldades, pero también perdió algo de fuerza.'; } }] : []),
        { t: `Hacerte la limpia (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); if (M.prob(0.75 + Math.min(10, M.hab('suerte')) * 0.02)) { gente(3, 4); return segun('limpia', 'El huevo sale con la cara de tu competencia. Cuatro días se te llena el local.', 'El huevo sale con dos yemas: una es la envidia, y la otra, quien te la tiene. Cuatro días se te llena el local.'); } return segun('limpia', 'El huevo sale normal. «Entonces lo tuyo es de nacimiento», dice, y cobra igual.', 'El huevo sale más sano que tú. «Pues a él sí le sirvió», dice, y cobra igual.'); } },
        ...(m ? [] : [{ t: 'Que mejor limpie la vitrina', a: () => M.prob(0.35) ? 'La sacude con ruda y aparece algo atrás del mueble. ' + regalo({}) : 'La vitrina queda bendita y llena de hojitas.' }]),
        { t: 'Decirle que no crees en eso', a: () => { if (M.prob(0.4)) { const v = escala(0.07); paga(v); return `Al cerrar se te cae un frasco, te muerde el gato y se funde el foco. El chistecito sale en ${$(v)}.`; } return '«Eso dijo el anterior», contesta. Y se va riéndose bajito.'; } },
      ]; },
    },
    trompo: {
      cara: 'taquero', cada: 36, si: s => s.dia >= 7 && s.hist.cap < 4,
      texto: () => segun('trompo', 'Le empeño el trompo del pastor, con todo y piña. Es cosa seria: a ese trompo le han pedido matrimonio.', 'Otra vez le traigo el trompo, con todo y piña. Se casa mi hermana y quiere banda, mantel y paloma. Yo nada más había ofrecido los tacos.', 'Se me descompuso el refri y ando corto. Le dejo el trompo, que es lo que más quiero en el mundo. Después de mi mamá. Bueno, empatados.'),
      ops: () => { const c = escala(0.45), t = escala(0.03); return [
        { t: `Prestarle ${$(c)}`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.programar('trompo2', 4, { c }); return segun('trompo', 'Deja el trompo girando junto a la caja. El gato no se le despega en cuatro días.', 'Lo deja con una hojita de instrucciones: cuándo gira, cuándo descansa y qué cumbia le gusta. El gato se la aprende de memoria.'); } },
        { t: `Comprarle una orden con todo (${$(t)})`, si: S().efectivo >= t, no: 'No te alcanza', a: () => { paga(t); M.cambiarRep(3); return segun('trompo', 'Le invitas a la fila de clientes. Nadie regatea con la boca llena.', 'Con copia, con piña y con todo. La fila se acaba la orden y luego la salsa, sola, a cucharadas.'); } },
        { t: 'Decirle que tú eres de suadero', a: () => { M.cambiarRep(-1); return segun('trompo', 'Se quita el gorro, despacio. «Con permiso.» Hay ofensas que no tienen salsa.', 'Guarda un minuto de silencio, como en los estadios. «Cada quien sus penas», dice, y se lleva su piña.'); } },
      ]; },
    },
    trompo2: {
      cara: 'taquero', vuelve: true,
      texto: () => segun('trompo2', 'Vengo por mi trompo. Aquí está lo suyo, con intereses, cilantro y cebolla.', 'Vengo por mi trompo. No sabe lo feo que es despertar y que no huela a piña. Aquí está lo suyo, con intereses.', 'Ya junté lo de mi trompo. Hasta le traje su piña nueva, para que se vaya guapo. Aquí está lo suyo, con intereses.'),
      ops: d => { const v = M.redondear(d.c * 1.4); return [
        { t: `Cobrarle completo (${$(v)})`, a: () => { cobra(v); return 'Paga en billetes con olor a adobo. Van a oler así todo el mes.'; } },
        { t: `Perdonarle los intereses (${$(d.c)})`, a: () => { cobra(d.c); M.cambiarRep(7); return 'Se le aguada el ojo; dice que es la cebolla. Desde hoy, el barrio entero sabe que eres gente derecha.'; } },
      ]; },
    },
    lomas: {
      cara: 'fifi', cada: 34, si: s => s.dia >= 9,
      texto: () => segun('lomas', 'O sea, hola. Busco un collar para Maximiliano, porque el suyo es de la temporada pasada. Maximiliano es él. No lo mires a los ojos.', 'Hola, somos nosotros otra vez. Maximiliano tiene boda el sábado y no va a ir con lo mismo que llevó al bautizo. ¿Qué tienes de collares?', 'O sea, urge. Llegó al parque un pug con cadena de oro y Maximiliano dejó de comer. Enséñame algo que brille más que esa cadena.'),
      ops: () => { const j = M.libres().filter(i => D.TIPO[i.tipo].cat === 'joyas' && !i.falsoSabido).sort((a, b) => M.valorAparente(b) - M.valorAparente(a))[0], v = j ? M.redondear(M.valorAparente(j) * 1.6) : 0; return [
        { t: j ? `Venderle: ${M.nombreObjeto(j)} (${$(v)})` : 'Venderle una joya para el perro', si: !!j, no: 'No tienes joyas en la bodega', a: () => { cobra(v); M.quitar(j.id); M.anotaVenta(j, v); return segun('lomas', 'El chihuahua se la prueba, se mira en la vitrina y aprueba con un estornudo.', 'Maximiliano se la prueba, camina hasta la puerta, voltea y regresa. En su idioma, eso es «me la llevo puesta».'); } },
        { t: 'Hacerle reverencia al emperador', a: () => { if (M.prob(0.6)) { gente(2, 3); return 'Maximiliano te lame la nariz. Pupé te recomienda en su grupo de yoga: tres días llega gente bonita.'; } return 'Maximiliano te muerde la reverencia. Pupé le pide perdón… a él.'; } },
        { t: 'Decirle que aquí no se atienden mascotas', a: () => { M.cambiarRep(-3); return segun('lomas', '«Ay, qué fuerte», dice ella. El perro no dice nada, pero toma nota.', '«No es mascota: es mi socio», contesta. Maximiliano sale primero, y ella le detiene la puerta.'); } },
      ]; },
    },
    estrella: {
      cara: 'estrella', cada: 30, si: s => s.dia >= 7,
      texto: () => segun('estrella', 'Hoy grabo video y necesito algo que brille más que yo. Pago el doble. ¿Qué tienes de joyas?', 'Vengo por la segunda parte del video. En la primera se vieron más las joyas que yo, y así me gusta. ¿Qué me enseñas ahora? Pago el doble.', 'Hoy canto en la tele y en el camerino no brilla nada. Ni el foco. ¿Qué tienes de joyas? Pago el doble, pero rápido, que salgo en una hora.'),
      ops: () => { const j = M.libres().filter(i => D.TIPO[i.tipo].cat === 'joyas').sort((a, b) => M.valorAparente(b) - M.valorAparente(a))[0]; const v = j ? M.redondear(M.valorAparente(j) * 1.9) : 0; return [
        { t: j ? `Venderle: ${M.nombreObjeto(j)} (${$(v)})` : 'Venderle una joya', si: !!j, no: 'No tienes joyas en la bodega', a: () => { cobra(v); M.quitar(j.id); M.anotaVenta(j, v);
          if (j.falso) { M.cambiarRep(-12); return 'Se la pone y se le pinta el cuello de verde en plena grabación. El video se hace viral. Tu tienda también, y no para bien.'; }
          M.cambiarRep(3); return segun('estrella', 'Se va sin contar el cambio. Sales tres segundos en el video.', 'Se la pone y el foco de la entrada se ve apagado junto a ella. Ante las cámaras dice el nombre de tu tienda. Mal, pero lo dice.'); } },
        { t: 'Prestarle algo brillante a cambio de publicidad', a: () => { gente(2, 3); return segun('estrella', 'Se lleva la lámpara de tu escritorio como collar. Los próximos tres días llega más gente.', 'Se cuelga el candado de tu cortina como arete. Tres días llega gente a preguntar si los tienes en par.'); } },
        { t: 'Pedirle un autógrafo y ya', a: () => { const v2 = escala(0.12); cobra(v2); return segun('estrella', `Al primero que pasa se lo vendes en ${$(v2)}.`, `Firma una servilleta y le planta un beso. Se vende sola, en ${$(v2)}.`); } },
      ]; },
    },
    chelo: {
      cara: 'abuela', cada: 38, si: s => s.dia >= 5,
      texto: () => veces('chelo') || S().enc.vistos.voz1 ? turno('chelo', ['Mij[o|a], ¿me cuidas a Factura un par de días? Voy a ver a mi comadre, y ella tiene gato. Bueno, tú también, pero el tuyo es gente decente.', 'Te encargo a Factura, mij[o|a]. Ya aprendió una palabra nueva. No te la digo: mejor que te agarre de sorpresa.', 'Mij[o|a], ¿me cuidas a Factura? Van a fumigar la casa, y él insiste en quedarse a supervisar.']) : 'Mij[o|a], ¿me cuidas a mi perico? Se llama Factura. Es muy callado… cuando duerme.',
      ops: () => [
        { t: 'Cuidarlo con gusto', a: () => { M.programar('chelo2', 2); M.cambiarRep(2); return segun('chelo', 'Factura se instala en la caja registradora y repite todos los precios.', 'Factura se para en la caja y a cada cliente le grita «¡más barato!». Nadie sabe de parte de quién está.'); } },
        { t: 'Cobrarle la guardería', a: () => { const v = escala(0.15); cobra(v); return segun('chelo', `Te paga ${$(v)} y te mira como si le hubieras cobrado el aire.`, `Te paga ${$(v)} en monedas de a peso, una por una, sin dejar de mirarte.`); } },
        { t: 'Inventar una alergia a las plumas', a: () => segun('chelo', 'No te cree, pero te deja un tóper de arroz.', '«¿Y al arroz también eres alérgic[o|a]?» Te deja el tóper de todos modos.') },
      ],
    },
    chelo2: {
      cara: 'abuela', vuelve: true,
      texto: () => segun('chelo2', 'Vengo por Factura. Dice que eres buena persona y que cobras muy caro.', 'Ya vine por Factura, mij[o|a]. Se oye desde allá afuera: anda regateando solo, y va ganando.', 'Vengo por mi perico. La casa estuvo tan calladita que no pude dormir.'),
      ops: () => [
        { t: 'Entregarle a Factura', a: () => segun('chelo2', 'Doña Chelo saca algo de su bolsa. «Era de mi difunto. A él ya no le hace falta.» ', 'Doña Chelo rebusca entre recibos y pastillas. «Mi difunto guardaba esto en un calcetín. Nunca me dijo por qué.» ') + regalo({ seguro: true, rarMin: 1 }) },
      ],
    },
    impuestos: {
      cara: 'licenciado', cada: 34, si: s => s.dia >= 12,
      texto: () => segun('impuestos', 'Auditoría de rutina. Falta el formato 27-B, por triplicado, con copia para usted, que también falta.', 'Vengo por lo del formato 27-B. Ya no existe. Ahora es el 27-C, que pide lo mismo, pero con tinta azul.', 'Revisión de rutina. Su expediente ya pesa tres kilos y lo traje en un diablito. Aun así, le falta una hoja.'),
      ops: () => { const c = Math.max(50, M.redondear(S().efectivo * 0.09)); return [
        { t: `Pagar la multa (${$(c)})`, a: () => { paga(c); M.cambiarRep(3); return segun('impuestos', 'Sella el papel. Sella la mesa. Sella tu mano. Todo en orden.', 'Sella el recibo, la copia y la copia de la copia. Ya en la salida, sella la puerta. Todo en orden.'); } },
        { t: 'Demostrar que las cuentas cuadran', si: M.hab('competencia') >= 5, no: `${D.HABILIDADES.competencia.n} 5`, a: () => { M.cambiarRep(5); return segun('impuestos', 'Le encuentras un error en su propia suma. Se va pidiendo perdón.', 'Revisa todo dos veces y no halla ni una coma mal puesta. Se va triste, con el sello seco.'); } },
        { t: 'Ofrecerle «un cafecito»', a: () => { const v = paga(Math.min(S().efectivo, M.redondear(c * 0.4))); if (M.prob(0.65)) { M.cambiarRep(-6); return v ? `El café costó ${$(v)} y no llevaba café.` : 'No traías ni para el café. Se fue conmovido, con todo y formato.'; } const p = paga(Math.min(S().efectivo, c)); M.cambiarRep(-12); return `Resultó honesto. Pagas la multa, el café y la vergüenza: ${$(v + p)}.`; } },
      ]; },
    },
    video: {
      cara: 'hacker', cada: 36, si: s => s.dia >= 8 && s.hist.cap < 3,
      texto: () => segun('video', 'Estoy en vivo desde la tienda más honesta del barrio… ¿o no? Tengo doscientos mil viéndote. Di algo.', 'En vivo otra vez. La gente votó por volver aquí: le ganaste por poquito a una coladera. Tengo doscientos mil viéndote. Di algo.', 'Estoy en vivo. Apuestan a que no dices ni una palabra. Yo aposté a que sí, así que no me falles. Di algo.'),
      ops: () => [
        { t: 'Dar un discurso inspirador', a: () => { if (M.prob(0.35 + M.hab('carisma') * 0.055)) { gente(2, 4); M.cambiarRep(6); return 'Te vuelves frase de taza. Cuatro días con más clientes.'; } M.cambiarRep(-4); return 'Se te va la voz a la mitad. Ya eres sticker.'; } },
        { t: 'Mostrar tu objeto más raro', si: M.libres().length > 0, no: 'Tu bodega está vacía', a: () => { const it = M.libres().sort((a, b) => b.rareza - a.rareza)[0]; if (it.falso) { it.falsoSabido = true; M.cambiarRep(-6); return `En los comentarios descubren que es falso: ${M.nombreObjeto(it)}. Por lo menos ahora lo sabes.`; } gente(1, 4); return `Todos preguntan por: ${M.nombreObjeto(it)}. Cuatro días con más clientes.`; } },
        { t: 'Apagarle la luz', a: () => 'Ella transmite diez minutos a oscuras. Es su video más visto.' },
      ],
    },
    kimmy: {
      cara: 'influencer', cada: 32, si: s => s.dia >= 20 && M.llego('nave'),
      texto: () => segun('kimmy', 'Hola, mis amores, estamos en este lugar que nadie conoce… ¿Me regalas algo y te etiqueto? Es canje. O sea, tú me das y yo te doy visibilidad.', 'Hola, mis amores, volvimos al lugar que nadie conocía hasta que llegué yo. ¿Hacemos canje? Tú me das una pieza y yo te etiqueto.', 'Hola, mis amores, hoy toca «cosas con historia». No sé cuál historia, pero en cámara se ven divinas. ¿Me regalas algo y te etiqueto?'),
      ops: () => { const it = M.libres().filter(i => !i.magia).sort((a, b) => M.valorAparente(a) - M.valorAparente(b))[0]; return [
        { t: it ? `Hacer el canje: ${minus(M.nombreObjeto(it))}` : 'Hacer el canje', si: !!it, no: 'No tienes nada que darle', a: () => { M.quitar(it.id); gente(4, 4); return segun('kimmy', 'Sube diecisiete videos y en ninguno sale la dirección. Aun así, cuatro días no cabe la gente.', 'La estrena a cuadro, grita de emoción y la vuelve a estrenar, porque no estaba grabando. Cuatro días no cabe la gente.'); } },
        { t: 'Ofrecerle visibilidad tú a ella', a: () => { if (M.prob(0.3 + M.hab('carisma') * 0.05)) { const v = escala(0.6); cobra(v); return `Se queda callada tres segundos, su récord. Te paga ${$(v)} por salir junto a tu mostrador.`; } return '«Ay, qué intenso», dice, y le pone filtro a la salida.'; } },
        { t: 'Pedirle que pague como todos', a: () => { M.cambiarRep(3); return segun('kimmy', '«¿Pagar? ¿Con… dinero?» Lo busca en internet. Los de la fila le aplauden a tu dignidad.', '«¿Y cuánto es eso en corazones?» Se va a preguntarles a sus seguidores. Los de la fila todavía se están riendo.'); } },
      ]; },
    },
    motociclista: {
      cara: 'motociclista', cada: 60, si: s => s.dia >= 10,
      texto: () => veces('motociclista2') ? turno('motociclista2', ['Ya encontré a mi papá, ¿te acuerdas? Pues me salió con que tengo un tío en Tijuana. Me falta para la gasolina. Te lo pago con algo del camino.', 'Papá, listo. Tío, listo. Nada más me falta una prima en Mérida, y de aquí a Mérida es mucha gasolina. ¿Me prestas? Te lo pago con algo del camino.'], 1)
        : segun('motociclista', 'Voy a cruzar el país en moto para encontrar a mi papá. Me falta para la gasolina. Te lo pago con algo del camino.', 'Sigo sin encontrar a mi papá. La otra vez llegué hasta la caseta y se me acabó la gasolina. ¿Ahora sí me prestas? Te lo pago con algo del camino.', 'Me dijeron que a mi papá lo vieron en Oaxaca. O en Chihuahua. No se pusieron de acuerdo. Me falta para la gasolina. Te lo pago con algo del camino.'),
      ops: () => { const c = escala(0.7); return [
        { t: `Prestarle ${$(c)}`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.programar('motociclista2', 8, { c }); return segun('motociclista', 'Te abraza. Te truena la espalda. Se va hacia el atardecer, que queda al lado contrario.', 'Se despide de ti, del gato y del mostrador. Arranca a la sexta patada y se va con medio tanque y mucha fe.'); } },
        { t: 'Darle un sándwich', a: () => { M.cambiarRep(2); return segun('motociclista', '«Esto también es gasolina», dice con la boca llena.', '«¿No tendrás otro para el camino?» Se lleva dos, por si se pierde.'); } },
      ]; },
    },
    motociclista2: {
      cara: 'motociclista', vuelve: true,
      texto: () => segun('motociclista2', 'Encontré a mi papá. Vende tamales a la vuelta de tu primer puesto. Total, te traje esto de la carretera.', 'Encontré a mi tío. No estaba en Tijuana: estaba en casa de mi papá, cenando tamales. Total, te traje esto de la carretera.', 'Mi prima ya no vive en Mérida. Vive aquí a la vuelta, y vende cascos. Total, te traje esto de la carretera.'),
      ops: () => [{ t: 'Recibirlo', a: () => regalo({ rarMin: 2, seguro: true }) }],
    },
    turista: {
      cara: 'turista', cada: 36, si: s => s.dia >= 5,
      texto: () => segun('turista', '¡Hola, amig[o|a]! Yo perder otra vez. ¿Este ser el museo de arte moderno? Yo pagar entrada.', '¡Amig[o|a]! Ayer yo sí encontrar museo. Muy bonito. Hoy perder museo otra vez. ¿Ser aquí? Yo pagar entrada.', '¡Hola, hola! Señor de tacos decir: «museo, derecho, derecho». Yo caminar derecho tres días. ¿Esto ser museo? Yo pagar entrada.'),
      ops: () => { const v = escala(0.2); return [
        { t: `Cobrarle la entrada (${$(v)}) y darle el recorrido`, a: () => { cobra(v); M.cambiarRep(-1); return segun('turista', 'Se toma foto con la caja fuerte. «Muy conceptual.»', 'Se queda media hora frente al extintor, con la mano en la barbilla. «Esta pieza tener mucho dolor.»'); } },
        { t: 'Explicarle dónde queda el museo', a: () => { M.cambiarRep(4); if (M.prob(0.4)) { gente(1, 3); return 'Te recomienda en un foro de viajeros. Llegará más gente tres días.'; } return segun('turista', 'Agradece y se va en la dirección contraria.', 'Apunta todo en una libreta, da las gracias y deja la libreta en el mostrador.'); } },
      ]; },
    },
    viajero: {
      cara: 'relojero', cada: 40, si: s => s.dia >= 14,
      texto: () => segun('viajero', 'Vengo de la semana que entra: me equivoqué de cuerda. Le traje el periódico. Elija bien la sección, que nada más me dejaron pasar una hoja.', 'Otra vez le di de más a la cuerda y fui a dar a pasado mañana. No se pierde de mucho. Le traje una hoja del periódico: escoja la sección.', 'Salí por el pan y regresé con el periódico de la semana que entra. Al pan sí llegué tarde. Escoja una sección, que es la hoja que me cupo en la bolsa.'),
      ops: () => {
        const cats = Object.keys(D.CATS).filter(c => c !== 'poder').sort(() => M.azar() - 0.5).slice(0, 3);
        return cats.map(c => ({ t: `Leer la sección de ${D.CATS[c].toLowerCase()}`, a: () => { S().moda = S().moda.filter(m => m.cat !== c); S().moda.push({ cat: c, mult: 1.5, hasta: S().dia + 4 }); return `«${D.CATS[c]} sube 50 % estos cuatro días.» ` + segun('viajero', 'Cuando levantas la vista, Don Segundo ya se fue. O todavía no llega.', 'Don Segundo se despide, se va y luego te saluda. En ese orden.'); } }));
      },
    },
    reto: {
      cara: d => { const l = ['coleccionista', 'maestra'], x = l.filter(y => !M.vino(y)); return (d.cara ??= M.elegir(x.length ? x : l)); }, cada: 14, si: s => s.dia >= 6,
      texto: d => { if (d.q == null) { d.q = M.entero(0, D.PREGUNTAS.length - 1); d.orden = [0, 1, 2].sort(() => M.azar() - 0.5); } return `${d.cara === 'maestra' ? 'Examen sorpresa. Guarde el acordeón.' : 'Si vas a vender historia, hay que saber historia.'} A ver: ${D.PREGUNTAS[d.q][0]}`; },
      ops: d => { const p = D.PREGUNTAS[d.q], v = escala(0.35); return d.orden.map(i => ({ t: p[1][i], a: () => { if (i === p[2]) { cobra(v); M.cambiarRep(3); return `¡Correcto! Pierde la apuesta y te paga ${$(v)}. Las respuestas salen en tu tabla de lotería.`; } M.cambiarRep(-1); return `Era «${p[1][p[2]]}». Suspira y anota algo en su libreta. Las respuestas salen en tu tabla de lotería.`; } })); },
    },
    billete: {
      cara: 'fortuna', cada: 30, si: s => s.dia >= 5,
      texto: () => segun('billete', 'Me queda un cachito de la lotería, [joven|señorita]. Termina en el número de su suerte. ¿Cuál es? Ese mero.', 'Soñé un número, [joven|señorita], y amaneció en mi bolsa. Nada más me queda este cachito. ¿Se lo lleva?', 'Este cachito no lo quiso nadie, [joven|señorita]. Y los que nadie quiere son los buenos: así me casé yo. ¿Se lo lleva?'),
      ops: () => { const c = escala(0.12); return [
        { t: `Comprar el cachito (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.programar('billete2', 1, { c }); return segun('billete', 'Lo guardas junto a la caja. El sorteo es mañana.', 'Lo pones abajo de una estampita, por si ayuda. El sorteo es mañana.'); } },
        { t: 'Mejor no', a: () => segun('billete', '«Luego no diga que no le avisé.»', 'Se lo ofrece al gato. El gato lo huele, lo piensa y tampoco lo quiere. «Qué familia tan desconfiada», dice.') },
      ]; },
    },
    billete2: {
      cara: 'fortuna', vuelve: true,
      texto: () => segun('billete2', '¿Ya vio el periódico? Páselo, páselo, que me tiembla la mano.', '¿Ya salió el sorteo? No me diga, no me diga. Bueno, sí, pero despacito.', 'Ya están los números, [joven|señorita]. Yo tapo la lista con la mano y usted la va destapando. Así dura más el gusto.'),
      ops: d => [{ t: 'Revisar el número', a: () => { const p = M.azar() - Math.min(14, M.hab('suerte')) * 0.012; if (p < 0.05) { const v = M.redondear(d.c * 25); cobra(v); return `¡Premio mayor! Ganas ${$(v)}. La tía exige un taco.`; } if (p < 0.32) { const v = M.redondear(d.c * 3); cobra(v); return `Reintegro con suerte: ganas ${$(v)}.`; } return segun('billete2', 'Ni un número. «Pero casi», dice la tía. No fue casi.', 'Le atinaste a la serie, al año y al precio. Al número, no. «Ya va agarrando puntería», dice la tía.'); } }],
    },
    profeta: {
      cara: 'metalero', cada: 60, si: s => s.dia >= 40,
      texto: () => veces('profeta') ? turno('profeta', ['EL FIN ESTÁ MÁS CERCA QUE LA OTRA VEZ. ESO SÍ LO PUEDO COMPROBAR. ¿Me guarda el cartel mientras voy al baño?', 'EL FIN SE TARDÓ. HA DE HABER TRÁFICO. ¿Me guarda el cartel mientras voy al baño?'], 1) : S().infinito ? `EL FIN ESTÁ CERCA. ME HABÍA EQUIVOCADO EN UNA SUMA: ES EL DÍA ${S().dia + 40}. ¿Me guarda el cartel mientras voy al baño?` : `EL FIN ESTÁ CERCA. LO CALCULÉ: EL DÍA ${D.REGLAS.ultimoDia}. ¿Me guarda el cartel mientras voy al baño?`,
      ops: () => [
        { t: 'Guardarle el cartel', a: () => { M.cambiarRep(1); gente(1, 2); return segun('profeta', 'Lo cuelgas en la entrada. Vendes más linternas que nunca, y eso que no vendes linternas.', 'Lo cuelgas al revés y nadie lo nota. Dos días llega gente a hacer sus compras de pánico.'); } },
        { t: 'Preguntarle si acepta empeños', a: () => { const v = escala(0.1); cobra(v); return `Te paga ${$(v)} por escucharlo. «TOTAL, YA QUÉ.»`; } },
        { t: S().infinito ? 'Decirle que tú ya lo viste' : 'Decirle que ya sabías la fecha', a: () => 'Se quita los audífonos. «¿En serio? …¿Y usted está tranquil[o|a]?» Te regala una estampita de San Judas, muy metalera.' },
      ],
    },
    novia: {
      cara: 'novia', cada: 45, si: s => s.dia >= 8,
      texto: () => M.falta('sanantonio') ? segun('novia', 'Lo tuve de cabeza tres meses, ¿y qué me trajo? Un novio que corre muy rápido. ¿Me compras este San Antonio? A ver si a ti sí te hace caso.', 'San Antonio y yo ya no nos hablamos. Me mandó otro novio: este corre menos, pero se esconde mejor. ¿Me compras al santo? A ver si contigo sí se porta.', 'Ya le ofrecí al santo regresarlo de pie, con flores y con nicho. Nada. Este San Antonio es soltero y nos quiere a todos igual. ¿Me lo compras?')
        : segun('novia', '¡Ya no me voy a casar! …Bueno, hasta el sábado. ¿Me guardas el vestido? Es que en mi casa ya le tienen coraje.', 'Otra boda, otro vestido, y otra vez llegué yo sola. Lo bueno es que en el salón ya me hacen descuento. ¿Tienes un minuto?', 'El sábado me caso. Con quién, todavía no sé, pero el salón ya está pagado. ¿Tú crees que me estoy adelantando?'),
      ops: () => { const c = escala(0.06); return [
        ...merca('sanantonio', 1.7, 'Lo dejas de cabeza, como venía. Te guiña un ojo. El de abajo.'),
        { t: `Invitarle un pastel de tres leches (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.cambiarRep(3); return segun('novia', 'Se come el piso de abajo, el de en medio y a los muñequitos. «Esto sí es compromiso», dice.', 'Se lo come con el velo puesto. «Este no me va a dejar plantada», dice, y pide que le envuelvan lo que sobró. No sobró.'); } },
        { t: 'Preguntarle si el novio era alto, de traje y corría', a: () => segun('novia', 'Sale disparada en la dirección que señalas. En tacones. Nunca habías visto a nadie correr así.', 'No alcanzas a decirle para dónde. Ya va a media carrera, con el ramo entre los dientes.') },
      ]; },
    },
    mezcal: {
      cara: 'mezcalera', cada: 45, si: s => s.dia >= 12,
      texto: () => M.falta('gusano') ? segun('mezcal', 'Este mezcal trae gusano, pero este gusano opina. Se la pasa diciéndome qué es pirata y qué no. Ya me tiene mareada, y eso que yo no me mareo.', 'El gusano no se calla. Ayer le dijo a mi compadre que su reloj era pirata, y el reloj se lo regalé yo. Lléveselo usted, que sí le va a sacar provecho.', 'Hoy el gusano me corrigió la receta. A mí, que tengo cuarenta años en esto. Lo peor es que tenía razón. Lléveselo, por favor.')
        : segun('mezcal', 'Traigo del bueno, del que se toma a besitos. ¿Le sirvo uno a la clientela? La gente regatea más bonito.', 'Hoy traje del que guardo para bodas y velorios. No hay ni boda ni velorio, pero hay ganas. ¿Le sirvo uno a la clientela?', 'Este lo destiló mi abuela y lo probó medio pueblo. El otro medio todavía no despierta. ¿Le sirvo uno a la clientela?'),
      ops: () => { const c = escala(0.12); return [
        ...merca('gusano', 2.1, '«Trátelo bien. Es muy sentido.»'),
        { t: `Poner una ronda para todos (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); gente(2, 3); M.cambiarRep(2); return segun('mezcal', 'A la segunda ronda todos son compadres. A la tercera, padrinos. Tres días vuelven con más gente.', 'Al primer traguito se saludan. Al tercero se perdonan las deudas. Las tuyas no. Tres días vuelven con más gente.'); } },
        { t: 'Decirle que estás en horas de trabajo', a: () => segun('mezcal', '«¿Y yo qué estoy haciendo, mij[o|a]?» Buen punto.', '«Yo también, y mire qué bien me va.» Se sirve uno ella sola, a tu salud.') },
      ]; },
    },
    muneca: {
      cara: 'chamaco', cada: 45, si: s => s.dia >= 10 && s.hist.cap < 4,
      texto: () => M.falta('munecaisla') ? segun('muneca', 'Me encontré esta muñeca en un canal. La dejé ahí. Llegué a mi casa y ya estaba en mi cama. ¿Me la compra? Se la dejo barata. Se la dejo gratis. Se la dejo y corro.', 'La muñeca no se quiere ir. La dejé en la escuela y volvió. La dejé en la iglesia y volvió con una veladora. Cómpremela, ¿sí?', 'La muñeca ya se sienta a desayunar con nosotros. Mi mamá le sirve. Le sirve primero que a mí. Cómpremela, ándele.')
        : segun('muneca', '¿No ha visto mi pelota? Cayó aquí adentro. Digo… arriba de eso, que ya estaba roto.', '¿No ha visto un trompo? Entró girando y ya no salió. Se oyó que algo se quebró, pero yo no oí nada.', '¿No ha visto mi resortera? Se me cayó por aquí. La piedra cayó primero, pero esa no es mía.'),
      ops: () => { const c = escala(0.09); return [
        ...merca('munecaisla', 0.9, 'La sientas en la repisa. Volteas un segundo. Ya está en la otra repisa.'),
        { t: `Darle para unas papitas (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.cambiarRep(2); return segun('muneca', 'Compra papitas, salsa y silencio. Le cuenta a toda su escuela que aquí tratan bien.', 'Regresa con papitas, con salsa y con cuatro amigos. «Es aquí», les dice, muy orgulloso.'); } },
        { t: 'Decirle que le vas a hablar a su mamá', a: () => segun('muneca', 'Se pone pálido hasta las pecas. En dos segundos ya no hay niño, ni pelota, ni polvo.', '«No le tengo miedo», dice, muy derechito. De lejos se oye que gritan «¡Pecas!» y desaparece.') },
      ]; },
    },
    fiesta: {
      cara: 'payaso', cada: 40, si: s => s.dia >= 9 && s.hist.cap < 4,
      texto: () => segun('fiesta', 'Tengo fiesta a las cuatro y se me ponchó la nariz, se me fue el ayudante y el conejo pidió vacaciones. Présteme el local, ¿sí? Son treinta niños. Tranquilos. Es broma: no son tranquilos.', 'Otra fiesta a las cuatro, y el salón me canceló: dicen que todavía les sale confeti de las lámparas. Présteme el local, ¿sí? Son treinta niños y un papá que cuenta por tres.', 'Hoy hay doble fiesta a las cuatro: bautizo y cumpleaños. Las dos son del mismo niño, que es muy ahorrativo. Présteme el local, ¿sí? Nada más vienen treinta.'),
      ops: () => { const v = escala(0.7); return [
        { t: `Rentarle el local (${$(v)})`, a: () => { cobra(v); return M.prob(0.55) ? destrozo(`Cobras ${$(v)}. Quedan globos hasta en la caja fuerte.`) : `Cobras ${$(v)}. Los niños se portan bien porque el gato los mira fijo.`; } },
        { t: 'Hacerla tú de ayudante', a: () => { if (M.prob(0.4 + M.hab('carisma') * 0.05)) { M.cambiarRep(6); gente(2, 3); return 'Te avientan un pastel a la cara y te sale natural. Treinta mamás apuntan tu dirección.'; } return 'Un niño llora. Luego otro. Luego Tachuelita. Terminas tú consolando a todos.'; } },
        { t: 'Decirle que te dan miedo los payasos', a: () => '«A mí también», confiesa, y se quedan los dos callados un ratito.' },
      ]; },
    },
    campana: {
      cara: 'candidato', cada: 36, calle: true, si: s => s.dia >= 11,
      texto: () => segun('campana', 'Vecin[o|a], su fachada necesita un cambio verdadero: mi cara, de seis metros. Le pago la lona. Y cuando gane, le pongo un puente. ¿Hay río? Le pongo río.', 'Vecin[o|a], mi lona de la otra calle se la llevó el viento, con todo y promesas. ¿Me renta su fachada? Esta vez la amarro yo.', 'Vecin[o|a], la encuesta dice que nadie me conoce. ¡Es una gran ventaja! Nadie habla mal de mí. ¿Me renta su fachada? Mi cara ya es de siete metros.'),
      ops: () => { const v = escala(0.8); return [
        { t: `Colgarle la lona (${$(v)})`, a: () => { cobra(v); M.cambiarRep(-5); return `Cobras ${$(v)}. ` + segun('campana', 'La lona tapa el sol, el letrero y a una paloma que vivía ahí. Los vecinos murmuran.', 'La cara te sigue con la mirada a donde vayas. Los vecinos se persignan al pasar.'); } },
        { t: 'Pedirle que pavimente la cuadra', a: () => { if (M.prob(0.35)) { gente(3, 5); M.cambiarRep(8); return '¡Lo hace! En una sola noche y con su propio dinero. Nadie entiende nada. Cinco días hay más gente.'; } return 'Lo anota en una libreta llena de promesas. La libreta es muy gruesa.'; } },
        { t: 'Decirle que aquí no se habla de política', a: () => { M.cambiarRep(3); return segun('campana', 'Te da la mano, te da un mandil, te da una despensa y se va sin entender el mensaje.', 'Promete que no va a decir ni una palabra más. Es la primera promesa que cumple.'); } },
      ]; },
    },
    baile: {
      cara: 'sonidero', cada: 34, calle: true, si: s => s.dia >= 7 && s.hist.cap < 3,
      texto: () => segun('baile', '¡Un saludo para [el dueño|la dueña] de este local que me va a dejar conectar tres mil watts en su enchufe! ¡Cerramos la calle! ¡Va que va con la cumbia de los empeñados!', '¡Un saludo para [el dueño|la dueña] de este local, que ya sabe a qué vengo! ¡Hoy traigo la bocina grande! ¡La otra era la chica! ¿Me prestas tu enchufe?', '¡Un saludo para el medidor de la luz, que ya me conoce! ¡Hoy tocamos por el cumpleaños del que cuida el poste! ¿Me prestas tu enchufe?'),
      ops: () => { const c = escala(0.15); return [
        { t: `Prestarle la luz (${$(c)} de recibo)`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); gente(3, 3); return 'Se va la luz en cuatro colonias, pero aquí se baila. Tres días la gente llega a preguntar por la cumbia y se queda a comprar.'; } },
        { t: 'Mandar un saludo por el micrófono', a: () => { M.cambiarRep(4); return '«¡Saludos a Doña Chelo, al Licenciado y a todos los que deben la renta!» La cuadra se siente vista.'; } },
        { t: 'Pedirle que le baje tantito', a: () => { M.cambiarRep(-2); return 'Le baja de tres mil a dos mil novecientos. Tiembla la vajilla en señal de protesta.'; } },
      ]; },
    },
    vals: {
      cara: 'quinceanera', cada: 45, si: s => s.dia >= 9 && s.hist.cap < 4,
      texto: () => segun('vals', 'Se me rajó un chambelán. Dice que «de rodilla». ¡Faltan dos horas! Necesito uno que baile, que no sude y que no sea mi primo.', 'Hoy son los quince de mi prima y se le rajó el mismo chambelán. ¡El mismo! Faltan dos horas, y el único que se ofrece es mi primo. ¿Me ayudas?', 'Ya soy la que consigue chambelanes, no sé cómo pasó. Hoy es la hija de la modista, faltan dos horas y todos se rajaron. Todos menos mi primo. ¿Me ayudas?'),
      ops: () => { const e = S().emp.find(x => x.g === 'm' && !x.viaje); return [
        { t: 'Bailar tú el vals', a: () => { if (M.prob(0.4 + M.hab('carisma') * 0.05)) { M.cambiarRep(8); return 'No pisas a nadie y hasta cargas a la festejada sin que te truene nada. Sales en el video, en cámara lenta.'; } M.cambiarRep(2); return 'Pisas a la festejada, al papá y al pastel. Pero le echaste ganas, y eso en el barrio cuenta.'; } },
        { t: e ? `Prestarle ${M.al(e.nombre)}` : 'Prestarle a alguien de tu banda', si: !!e, no: 'No tienes a quién mandar', a: () => { const v = escala(0.5); cobra(v); return `Resulta que ${M.suj(e.nombre)} estudió danza en la primaria. El papá llora y te manda ${$(v)} en un sobre con moño.`; } },
        { t: 'Recomendarle al primo', a: () => 'Llora. Se le corre el maquillaje. El primo, que estaba atrás, también llora.' },
      ]; },
    },
    cabras: {
      cara: 'chupacabras', cada: 40, si: s => [2, 3].includes(s.hist.cap),
      texto: () => segun('cabras', 'Buenas noches, colega human[o|a]. Busco… una cabra. Para… abrazarla. ¿No? ¿Y una foto de una cabra? ¿Y un queso, aunque sea?', 'Buenas noches otra vez, colega human[o|a]. Ya casi no pienso en cabras. Nada más de noche. Y un poquito de día. ¿No tendrá… un quesito? Es para un amigo.', 'Buenas noches, colega human[o|a]. Estoy a dieta: nada de cabras. Llevo… una hora. ¿Y si me distrae… con un queso?'),
      ops: () => { const c = escala(0.07); return [
        { t: `Conseguirle un queso (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); return 'Se le caen el bigote postizo y dos lágrimas. Te deja algo que traía en el portafolios. ' + regalo({ rarMin: 1, cat: 'rarezas' }); } },
        { t: 'Llamar a los periódicos', a: () => { gente(3, 3); M.cambiarRep(-2); return 'Posa para todas las fotos y en todas sale movido. Tres días llega gente a ver el charquito que dejó.'; } },
        { t: 'Hacer como que no notaste nada', a: () => { M.cambiarRep(1); return '«Gracias, colega», dice con la voz quebrada. Se despide de mano. Tiene tres dedos y muy buen apretón.'; } },
      ]; },
    },
    magia: {
      cara: 'mago', cada: 34, si: s => s.dia >= 8,
      texto: () => segun('magia', '¡Damas, caballeros y gato! Présteme una pieza de su vitrina y la haré desaparecer. Regresarla… es el segundo truco. Ese todavía lo estoy ensayando.', '¡Damas, caballeros y gato! ¡Ya me sale el segundo truco! No siempre, pero ya me sale. Présteme una pieza y lo comprobamos.', '¡Respetable público! O sea, usted y el gato. El sábado tengo un bautizo y no puedo llegar sin ensayar. ¿Me presta una pieza para desaparecerla?'),
      ops: () => { const it = M.libres().filter(i => !i.magia).sort((a, b) => M.valorAparente(a) - M.valorAparente(b))[0]; return [
        { t: it ? `Prestarle: ${minus(M.nombreObjeto(it))}` : 'Prestarle una pieza', si: !!it, no: 'No tienes qué prestarle', a: () => { M.quitar(it.id); if (M.prob(0.55 + Math.min(10, M.hab('suerte')) * 0.02)) return '¡Nada por aquí, nada por allá, y… eso no era lo que metí! ' + regalo({ rarMin: Math.min(3, it.rareza + 1), pFalso: 0.05 }); const v = M.redondear(M.valorAparente(it) * 0.4); cobra(v); return `Desaparece la pieza, desaparece el sombrero y casi desaparece él. Te paga ${$(v)} con mucha pena.`; } },
        { t: 'Pedirle que desaparezca una deuda', a: () => segun('magia', '«Eso ya no es magia: es contabilidad.» Se va caminando para atrás, haciendo reverencias, y se tropieza con el gato.', '«Ese truco lo intenté con las mías. El que desapareció tres meses fui yo.»') },
        { t: 'Aplaudirle desde lejitos', a: () => { M.cambiarRep(1); return segun('magia', 'De la manga le salen una paloma, un pañuelo y la cuenta de la luz.', 'Agradece tres veces y le regala una flor al gato. La flor es el recibo del agua, muy bien doblado.'); } },
      ]; },
    },
    rifa: {
      cara: 'monja', cada: 34, si: s => s.dia >= 8,
      texto: () => segun('rifa', 'Es para el techo del convento, que ya parece colador. Boletos de la rifa. El premio es sorpresa: ni yo sé qué es, y eso que yo lo envolví.', 'Ya juntamos para medio techo. Lo malo es que llueve en la otra mitad. Traigo más boletos de la rifa, y el premio otra vez es sorpresa.', 'Nada más falta un pedacito de techo, y es justo el que me toca a mí. Traigo otra rifa. El premio lo envolví con los ojos cerrados, para no hacer trampa.'),
      ops: () => { const c = escala(0.35); return [
        { t: `Comprarle una tira completa (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.cambiarRep(4); return M.prob(0.6 + Math.min(10, M.hab('suerte')) * 0.02) ? '¡Y el número ganador es… el suyo! ' + regalo({ rarMin: 1, seguro: true }) : segun('rifa', 'Se la saca el sacristán. Por tercer año seguido. Sor Presa ya lo tiene en la mira.', 'Se la saca el sacristán, como siempre. Sor Presa le pide que se levante las mangas.'); } },
        { t: 'Donar una pieza para el premio', si: M.libres().some(i => !i.magia), no: 'No tienes qué donar', a: () => { const it = M.libres().filter(i => !i.magia).sort((a, b) => M.valorAparente(a) - M.valorAparente(b))[0]; M.quitar(it.id); M.cambiarRep(9); gente(2, 3); return `Donas ${minus(M.nombreObjeto(it))}. En la misa del domingo dicen tu nombre completo, y tres días te mandan clientela.`; } },
        { t: 'Decirle que la suerte es pecado', a: () => segun('rifa', '«Pecado es la gotera, hijit[o|a].» Y te deja un boleto pegado en la frente.', '«Pues yo peco los jueves, de cinco a siete», contesta, y te deja el talonario para que lo pienses.') },
      ]; },
    },
    colmicoin: {
      cara: 'cripto', cada: 30, si: s => s.dia >= 15 && M.llego('bodega'),
      texto: () => segun('colmicoin', 'Bro. Bro. Saqué mi moneda: el colmicoin. Tiene un diente. Si metes hoy, mañana eres tu propio banco. O sea, sin cajeros. Ni dinero, a lo mejor. Pero libre.', 'Bro. Olvida lo de la otra vez. Saqué el colmicoin dos. Es igual, pero con dos dientes. O sea, el doble de diente. ¿Le metes?', 'Bro. Colmicoin tres. Este ya trae la muela del juicio. O sea, es una inversión seria. ¿Le metes?'),
      ops: () => { const c = escala(0.6); return [
        { t: `Meterle ${$(c)}`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.programar('colmicoin2', 3, { c }); return segun('colmicoin', 'Te manda una foto de un diente. «Esa ES la moneda, bro.» En tres días te enteras.', 'Te manda un certificado con tu nombre mal escrito. «Eso lo hace único, bro.» En tres días te enteras.'); } },
        { t: 'Ofrecerle comprar su computadora', a: () => { const v = escala(0.25); cobra(v); return segun('colmicoin', `Se la compras en nada y al rato la revendes: te quedan ${$(v)}. Iker dice que ahora minará «con la mente».`, `Se la compras con todo y calcomanías, y al rato la revendes: te quedan ${$(v)}. «Da igual, bro. Yo ya estoy en la nube.»`); } },
        { t: 'Explicarle qué es una tanda', a: () => { M.cambiarRep(1); return segun('colmicoin', 'Se le abren los ojos. «Espera. ¿Gente… que se conoce… y se paga? Bro, eso es disruptivo.»', 'Apunta «tanda» en su teléfono, con tres signos de admiración. «¿Y a la señora de la libreta quién la audita, bro?» Nadie se atreve.'); } },
      ]; },
    },
    colmicoin2: {
      cara: 'cripto',
      texto: () => segun('colmicoin2', 'Bro. Tengo dos noticias y las dos traen gráfica.', 'Bro. Ya salió la gráfica. La imprimí, porque en pantalla me daba miedo.', 'Bro. Antes de que veas la gráfica, quiero que sepas que te aprecio mucho.'),
      ops: d => [{ t: 'Ver la gráfica', a: () => { const p = M.azar(); if (p < 0.22) { const v = d.c * 5; cobra(v); return `¡Subió hasta la luna! Vendes a tiempo: ${$(v)}. Iker no vendió. Iker sigue en la luna.`; } if (p < 0.5) { const v = M.redondear(d.c * 1.5); cobra(v); return `Subió tantito y te sales con ${$(v)}. «Manos de papel», te dice, llorando de envidia.`; } return 'La gráfica es una resbaladilla. «Es una corrección sana, bro.» Perdiste todo, pero tienes la foto del diente.'; } }],
    },
    tanda: {
      cara: 'vecina', cada: 40, si: s => s.dia >= 6 && s.hist.cap < 3,
      texto: () => segun('tanda', 'Ando juntando la tanda y me falta un numerito. Todos muy cumplidos, ¿eh? Menos la Lupe. Pero de la Lupe luego le cuento.', 'Voy a echar otra tanda y me falta un numerito. La Lupe jura que ahora sí va a cumplir. Yo la vi cruzar los dedos, pero no soy chismosa.', 'Otra vez la tanda, corazón. Ya somos nueve, y con usted, diez. La Lupe va de última, por lo que usted ya sabe. Y si no sabe, siéntese.'),
      ops: () => { const c = escala(0.5), v = escala(0.05); return [
        { t: `Entrarle a la tanda (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.programar('tanda2', 9, { c }); return segun('tanda', 'Te apunta en una libreta con forro de Navidad. Te toca en nueve días. Lo de la Lupe estuvo fuerte.', 'Te apunta con pluma, que es cosa seria. Te toca en nueve días. Lo de la Lupe se pone cada vez mejor.'); } },
        { t: `Pagarle por el chisme completo (${$(v)})`, si: S().efectivo >= v, no: 'No te alcanza', a: () => { paga(v); const n = M.conocidos().filter(c => c.visitas && c.sabidos.length < c.rasgos.length); n.forEach(c => { c.sabidos = [...c.rasgos]; }); return n.length ? `Hora y media sin respirar. Ya sabes las mañas de ${n.length === 1 ? 'una persona más' : n.length + ' personas más'}.` : 'Hora y media sin respirar. Todo lo que te cuenta ya lo sabías, pero ella lo cuenta mejor.'; } },
        { t: 'Decirle que no eres de tandas', a: () => '«Bueno, bueno. ¿Y de tóperes?» Saca uno. No hay forma de decir que no a un tóper.' },
      ]; },
    },
    tanda2: {
      cara: 'vecina', vuelve: true,
      texto: () => segun('tanda2', 'Le tocó su número, corazón. Aquí está. Completito, menos lo de la Lupe.', 'Hoy le toca a usted, corazón. Aquí está lo suyo. Lo conté tres veces, y a la tercera ya me dio.', '¡Su número, corazón! Aquí está lo suyo. La Lupe manda saludos, y que la perdone. No me dijo de qué.'),
      ops: d => [{ t: 'Recibir la tanda', a: () => { if (M.prob(0.12)) { const v = M.redondear(d.c * 0.5); cobra(v); return `La Lupe se fue a Cancún con la mitad. Recibes ${$(v)} y una postal.`; } const v = M.redondear(d.c * 1.6); cobra(v); return `Recibes ${$(v)}. Doña Tuper los trae en un tóper, por supuesto, y te pide que se lo regreses.`; } }],
    },
    momia: {
      cara: 'momia', cada: 50, si: () => M.llego('portal'),
      texto: () => segun('momia', 'Estoy cansado de la vitrina del museo: mucha luz y poca plática. ¿Y si me exhibe usted unos días? No como, no ronco y no pido aguinaldo.', 'Soy yo otra vez. Me cambiaron de vitrina, y ahora me toca junto a los baños. ¿No tendrá un lugarcito para mí, unos días? Me pongo donde no estorbe.', 'En el museo me prestaron a otro museo, y ese me prestó a una escuela. Los niños me firmaron las vendas. ¿Me deja descansar aquí unos días?'),
      ops: () => { const c = escala(0.1); return [
        { t: `Rentarle una sillita (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); gente(4, 4); return segun('momia', 'Se sienta junto a la caja y saluda. Cuatro días hay fila para la foto. Unos gritan; otros le piden consejo.', 'Se sienta junto a la caja y no se mueve, que es lo que mejor le sale. Cuatro días hay fila, y una señora le teje una bufanda.'); } },
        { t: 'Preguntarle por los tesoros de su época', a: () => M.prob(0.5) ? '«Ah, sí. Enterré algo atrás de la iglesia.» Y ahí estaba. ' + regalo({ cat: 'historia', rarMin: 2, seguro: true }) : '«Mi tesoro era una dentadura.» Se queda buscándola en las bolsas un buen rato.' },
        { t: 'Regresarlo al museo con cuidado', a: () => { M.cambiarRep(5); return segun('momia', 'Lo envuelves en una cobijita de tigre. El museo te lo agradece; él, con el pulgar, más o menos.', 'Lo mandas en taxi. El chofer platica todo el camino y dice que por fin alguien lo supo escuchar. El museo te lo agradece.'); } },
      ]; },
    },
    rosca: {
      cara: 'panadero', cada: 45, si: s => s.dia >= 5 && s.hist.cap < 4,
      texto: () => segun('rosca', 'Le traje rosca, aunque no sea enero: me sobró el molde. Agarre su rebanada con confianza. ¿Por qué me ve así? Muérdale, muérdale.', 'Me encargaron una rosca para un bautizo y al final quisieron gelatina. Agarre su rebanada. Esa no. Bueno, sí: la que guste. Yo no dije nada.', 'Estoy practicando para enero, y esta rosca trae un niño que hice yo mismo, de mazapán. Agarre su rebanada. Si sale, avíseme, que no supe dónde quedó.'),
      ops: () => { const c = escala(0.14); return [
        { t: 'Morder con confianza', a: () => { if (M.prob(0.55)) { paga(c); M.cambiarRep(6); return `¡Te salió el niño! Te toca invitar los tamales: ${$(c)}. Hoy todos te quieren más. El niño también.`; } return 'Puro pan. Don Conchas se ve decepcionado. Te llevas la rebanada con más acitrón, que es la que nadie quiere.'; } },
        { t: 'Revisar la rebanada por abajo', a: () => { M.cambiarRep(-1); return 'Ahí está la patita del niño. La volteas con disimulo hacia el lado del comandante Barraza. Barraza paga los tamales.'; } },
        { t: 'Tragarte el niño', a: () => { const v = escala(0.05); paga(v); return `Nadie se entera. Nadie, excepto tu estómago: ${$(v)} de doctor y una radiografía preciosa.`; } },
      ]; },
    },
    pelea: {
      cara: 'boxeador', cada: 36, si: s => s.dia >= 8 && s.hist.cap < 3,
      texto: () => segun('pelea', 'Hoy peleo. O fue ayer. No, es hoy, porque ayer me dolía menos. ¿Me patrocina? Le pongo el nombre de su tienda en el calzoncillo.', 'Hoy es la revancha, jef[e|a]. De la primera no me acuerdo, pero dicen que estuvo buena. ¿Me patrocina? Todavía me queda lugar en el calzoncillo.', 'Hoy peleo contra uno que pega poquito, jef[e|a]. Eso dicen los que ya pelearon con él. Bueno, lo dicen con señas. ¿Me patrocina el calzoncillo?'),
      ops: () => { const c = escala(0.4); return [
        { t: `Patrocinarlo (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.programar('pelea2', 1, { c }); return 'Se va tirando golpes al aire. El aire va ganando.'; } },
        { t: 'Regalarle un consejo: agáchate', a: () => { M.cambiarRep(2); return '«¿Agáchate?» Lo repite como si fuera un idioma nuevo. Se agacha ahí mismo y se pega con el mostrador.'; } },
      ]; },
    },
    pelea2: {
      cara: 'boxeador',
      texto: () => segun('pelea2', '¡Jef[e|a]! ¡Ya terminó la pelea! ¿Quién ganó? No, en serio, ¿quién ganó?', '¡Jef[e|a]! Ya acabó la pelea. Todos me abrazaron, así que o gané o es mi cumpleaños. ¿Qué dice la tele?', '¡Jef[e|a]! Creo que gané. Traigo un cinturón. Aunque puede que sea el mío. ¿Lo vemos en la tele?'),
      ops: d => [{ t: 'Prender la tele', a: () => { if (M.prob(0.45)) { const v = M.redondear(d.c * 3); cobra(v); gente(2, 3); return `¡Ganó por nocaut! El otro se resbaló con su propia bata. Te tocan ${$(v)} y tu nombre sale en la tele, en un calzoncillo.`; } M.cambiarRep(1); return 'Perdió, pero de pie, dormido y saludando a su mamá. El público lo ovaciona. El dinero, ese sí, no vuelve.'; } }],
    },
    kermes: {
      cara: 'cura', cada: 45, si: s => s.dia >= 13,
      texto: () => segun('kermes', 'Hij[o|a], viene la kermés. Hay registro civil de a mentiritas, tómbola y pozole de verdad. Falta [un padrino|una madrina] de tómbola. Piénselo: Dios da ciento por uno, y yo doy recibo.', 'Hij[o|a], otra vez hay kermés. En la pasada juntamos para la campana, pero no para la cuerda. Me falta [un padrino|una madrina] de tómbola. Ayúdeme, que tengo que tocarla a pedradas.', 'Hij[o|a], viene otra kermés y el pozole se fue a votación. Ganó el rojo, y los del verde ya no me hablan. ¿Me ayuda con la tómbola, aunque sea por la paz?'),
      ops: () => { const c = escala(0.3), pir = barata(i => i.falso && i.falsoSabido); return [
        { t: `Ser [el padrino|la madrina] (${$(c)})`, si: S().efectivo >= c, no: 'No te alcanza', a: () => { paga(c); M.cambiarRep(10); gente(2, 3); return segun('kermes', 'Te casan de a mentiritas con tres personas y ganas un sartén. La parroquia completa ya sabe dónde está tu tienda.', 'Pasas la tarde en la cárcel de a mentiritas, porque nadie junta para tu fianza. Eso sí: la parroquia completa ya sabe dónde está tu tienda.'); } },
        { t: pir ? `Mandar a la tómbola una pirata: ${minus(M.nombreObjeto(pir))}` : 'Mandar una pieza pirata a la tómbola', si: !!pir, no: 'No tienes ninguna', a: () => { M.quitar(pir.id); if (M.prob(0.5)) { M.cambiarRep(5); return 'Se la saca el sacristán, que está feliz. Hay milagros que mejor no se revisan.'; } M.cambiarRep(-8); return 'Se la saca Valentina Lupa. Tarda cuatro segundos en darse cuenta y seis en contárselo a todos.'; } },
        { t: 'Decirle que luego lo ves', a: () => segun('kermes', '«Eso le dijo Tomás a la fe.» No sabes si eso pasó, pero te da cosita.', '«Luego es una palabra muy larga, hij[o|a].» Bendice la caja registradora y se va. Juras que ahora rechina distinto.') },
      ]; },
    },
  };

  /* ===== lo que hizo cada quien aquella noche =====
     Lo cuentan una sola vez, cuando ya sabes la verdad y te deben un favor. No dicen de quién eran los cuetes: eso lo tiene que decir él.
     t: lo que platican · ops: lo que les dices y lo que contestan · b: cómo queda en el tablero */
  const TESTIGOS = {
    chaneque: {
      t: 'Ji, ji. ¿Ya te contaron lo de aquella noche? Te falta mi parte. Todo el barrio andaba buscando cerillos para prender más velas, y no hallaron ni uno. Los escondí yo.',
      ops: [['¿Todos?', 'Saca un costal y lo vacía en el mostrador: trescientas cuarenta y siete cajitas, acomodadas por color. «Una por vecino. Soy travieso, pero ordenado.»'],
        ['Darle las gracias', '«No me digas gracias, que se me quita lo travieso.» Al rato te faltan las llaves. Al ratito aparecen, amarradas con un moño.']],
      b: 'Escondió todos los cerillos del barrio.' },
    nahual: {
      t: 'Buenas. Le debo una confesión. Aquella noche me tocó ser perro. Olí la pólvora desde afuera, bajé al sótano y me eché encima de las cajas, para que nadie les arrimara una vela.',
      ops: [['¿Las siete horas?', '«Las siete. Se me durmió una pata, luego la otra y al último la cola.» Todavía se la soba. «Al amanecer me sacaron a escobazos. No lo tome a mal, pero fue su abuelita.»'],
        ['Rascarle atrás de las orejas', 'Cierra los ojos y mueve una pata solita. «Ahí. Ahí mero.» Luego se acuerda de que es gente seria, se endereza y te pide que esto no salga de aquí.']],
      b: 'Se hizo perro y se echó encima de los cuetes.' },
    llorona: {
      t: 'Aquella noche no lloré. Ni tantito. Había niños dormidos en todas las casas, y si yo empezaba, salían corriendo con una vela en la mano. Siete horas me aguanté.',
      ops: [['¿Y cómo le hiciste?', 'Te enseña la orilla del rebozo: está mordida de punta a punta. «Al otro día lloré todo junto», te dice. «Por eso se inundó el mercado. Perdón por el mercado.»'],
        ['Decirle que ya puede llorar', '«¿De veras? ¿Ahorita?» Toma aire, abre la boca… y le gana la risa. Se espanta. «Ay, no. ¿Y esto qué es?» Se va riéndose bajito, para no acostumbrarse.']],
      b: 'No lloró en toda la noche, para no despertar a los niños.' },
    charronegro: {
      t: 'Aquella noche también vine. Me paré en la puerta con mi bolsa de oro abierta: el que la agarrara se salvaba él solo, y los demás no. Esperé siete horas.',
      ops: [['¿Y quién la agarró?', '«Nadie.» Lo dice despacio, como si todavía no lo creyera. «Trescientos cuarenta y siete, con la Muerte adentro, y ni uno metió la mano. Uno la miró mucho. Pero ese salió por cigarros.»'],
        ['¿Y tú qué querías que pasara?', '«Que la agarraran. De eso vivo.» Amarra la bolsa y se sube al caballo. «Pero vi a tu abuelo por la ventana, dale y dale. Es la única vez que me ha dado gusto perder.»']],
      b: 'Ofreció su oro en la puerta, y nadie lo agarró.' },
    luzbel: {
      t: '¿Aquella noche? Llegué con trescientos cuarenta y siete contratos, con copia al carbón. Firmabas y te ibas a tu casa san[o|a] y salv[o|a]. El alma era un detallito. ¿Y qué crees? ¡Ni uno firmó!',
      ops: [['¿Ni uno?', '«Una maestra jovencita me regresó el suyo corregido con tinta roja. Siete faltas de ortografía.» Se limpia una lágrima que echa humo. «Y tenía razón.»'],
        ['Preguntarle si guardó alguno', 'Saca uno, amarillento. En el renglón de la firma, con letra de tu abuelo, dice: «No, gracias. Ya estoy en tratos con otro». «Qué educado», dice Luzbel. «Me ardió como nada.»']],
      b: 'Llevó 347 contratos y nadie le firmó.' },
    tlaloc: {
      t: 'Te debo mi parte de aquella noche. Oí el caracol de tu abuelo, supe lo de los cuetes y mandé un aguacero para mojarlos. Le atiné a la azotea de junto.',
      ops: [['Darle las gracias de todos modos', '«La señora de esa casa amaneció empapada y nunca supo por qué.» Tú sí sabes: Doña Tuper todavía lo cuenta. Nada más que ella dice que fue un tinaco.'],
        ['¿Por qué un caracol?', '«Así se nos llama. Tu abuelo lo sopló pésimo: pensamos que era un burro. Por eso nos asomamos todos, a ver quién tenía un burro a esas horas.»']],
      b: 'Quiso mojar los cuetes y mojó la azotea de junto.' },
    xochiquetzal: {
      t: 'Aquella noche había una vela en el cuarto de atrás, criatura, junto a la cama donde venías llegando tú. Un descuido, y adiós. Yo la tapé con las dos manos. Siete horas.',
      ops: [['Verle las manos', 'Tiene una quemadita en la palma, con forma de pétalo. «No me duele», dice. «Es lo único feo que traigo puesto, y es lo que más me gusta.»'],
        ['Preguntarle cómo llegaste', '«A gritos, con la cara arrugada y sin un peso. Como llegan todos.» Te acomoda el cuello. «Pero la vela no se cayó. Y tú tampoco.»']],
      b: 'Cuidó con las manos la vela del cuarto de atrás.' },
    ehecatl: {
      t: '¡Fiu! Perdón, se me salió. Aquella noche no solté ni un soplido. ¿Te imaginas? Todo el barrio con velas prendidas, y yo con ganas de estornudar. Aguanté la respiración siete horas.',
      ops: [['¿Y luego?', '«Luego lo solté todo junto, en Veracruz.» Baja la voz, que en él es una brisa. «Se llevó cuatro techos y una marimba. La marimba la regresé.»'],
        ['Decirle que ya puede soltar', '«¡FIUUUUUU!» Se vuelan el periódico, los recibos y tres sombreros, y al gato se le peina todo para un lado. «Cuarenta años con ese pendiente», dice, y se ve más flaquito.']],
      b: 'Aguantó la respiración para no tirar ni una vela.' },
    quetzalcoatl: {
      t: 'Ese caracol se lo di yo a tu abuelo, para una emergencia. Aquella noche lo oí, agarré mis cosas y sssalí corriendo. Se me fue el camión. Llegué al otro día, cuando ya estaban barriendo.',
      ops: [['La intención es lo que cuenta', '«Eso dicen de mí desde mil quinientos diecinueve.» Se le bajan las plumas, y luego se le suben tantito. «Pero ayudé a barrer. Eso sssí nadie lo cuenta.»'],
        ['¿Y qué viste al llegar?', '«A tu abuelo dormido en una silla, con la pluma en la mano, y a todo el barrio desayunando. Nadie se acordaba de nada. Pregunté qué había pasado y me vendieron un atole.»']],
      b: 'Se le fue el camión. Llegó al otro día y ayudó a barrer.' },
    mictecacihuatl: {
      t: 'Aquella noche puse la mesa para trescientos cuarenta y siete, criatura. Con mantel. Y mi marido regresó solo, oliendo a café, con un papel en la mano y cara de que lo habían convencido.',
      ops: [['Pedirle perdón por la cena', '«¿Perdón? Nunca me ha dado tanto gusto que me planten.» Se acomoda las flores. «Comimos mole una semana. Y él no dejaba de hablar de tu abuelo.»'],
        ['¿Se enojó mucho?', '«Se hizo el enojado.» Se ríe bajito, y suena como sonaja. «Pero guardó el pagaré en su buró, junto a la cama. Ahí nada más guarda lo que le gusta.»']],
      b: 'Puso mesa para 347 y la dejaron plantada.' },
    huitzilopochtli: {
      t: '¡YO DETUVE EL AMANECER! ¡Tu abuelo necesitaba siete horas, y a la noche nada más le quedaban cinco! ¡Si salía el Sol, se acababa el regateo! ¡Así que lo detuve! …Bueno. Me hice el dormido.',
      ops: [['Aplaudirle', '«¡MÁS FUERTE!» Se infla al doble. «¡Dos horas acostado, con los ojos cerrados y muerto de hambre! ¡Nunca he peleado una batalla tan difícil!»'],
        ['¿Y nadie se dio cuenta?', '«¡Los gallos!» Baja la voz por primera vez en quinientos años. «Se quedaron calladitos conmigo, parados en la barda. No les digas que te dije. Los gallos son muy sentidos.»']],
      b: 'Se hizo el dormido dos horas para que no amaneciera.' },
    xolotl: {
      t: 'Guau. Digo: buenas. Aquella noche me avisaron que bajaban trescientos cuarenta y siete, todos juntos. Aparté los lugares, barrí el andén y hasta puse toallas limpias. Y no llegó nadie.',
      ops: [['Pedirle perdón por el plantón', '«¿Perdón? Ha sido mi mejor noche.» Mueve la cola y tira tres cosas. «Me quedé solo en el andén, con todas esas toallas. Dormí en todas.»'],
        ['¿Había lugar para mí?', '«El último, junto a la ventana.» Se le bajan las orejas. «Un boleto chiquito, de los de niño. Todavía lo traigo. No se preocupe: no tiene fecha.»']],
      b: 'Apartó 347 lugares y no llegó nadie.' },
    tezcatlipoca: {
      t: 'Aquella noche empañé con mi humo la ventana de tu abuelo. Desde afuera nada más se veían dos sombras platicando. Si la gente veía quién era la visita, salía corriendo con la vela en la mano.',
      ops: [['¿Y tú qué viste?', '«Todo. Soy el espejo.» Se queda viendo su reflejo. «Vi a un hombre muerto de miedo que no dejó de servir café. Llevo siglos mirando, y eso no lo había visto.»'],
        ['Darle las gracias', '«Ya sabía que me las ibas a dar.» El espejo se empaña poquito, y no es humo. «Lo que no sabía es que se iba a sentir así.»']],
      b: 'Empañó la ventana para que nadie viera quién era la visita.' },
  };
  /** La visita de alguien que viene a contar su parte. */
  const testimonio = id => ({ texto: () => TESTIGOS[id].t, ops: () => TESTIGOS[id].ops.map(([t, r]) => ({ t, a: () => { const l = S().bar.tes; l.push(id); return `${r} Lo apuntas en el tablero: ya te contaron ${l.length === 1 ? 'uno' : l.length}.`; } })) });

  /* las siete boletas, aquella noche y todo lo que viene en tramas.js */
  const T = globalThis.TRAMAS?.({ M, D, GE, E, S, $, paga, cobra, escala, flag, f, gente, minus, regalo, mejor, turno, segun, frag: fragmento });
  if (T) { E.nicanor.viejas = E.nicanor.ops; for (const [id, x] of Object.entries(T.cambia)) Object.assign(E[id], x); Object.assign(E, T.N); }

  /** Quién llega en cada visita. */
  const cara = (id, datos = {}) => { const c = E[id]?.cara; return typeof c === 'function' ? c(datos) : c; };
  /** La historia: pasa la escena que lleva más tiempo esperando. Una cada dos días, o diario si ya se juntaron varias. */
  function trama() {
    const s = S(), v = s.enc.vistos, q = s.enc.esp ??= {}, l = Object.keys(E).filter(id => E[id].trama && !v[id] && !(s.infinito && E[id].plazo) && cabe(id) && E[id].si(s)); if (!l.length) return null;   // plazo: ya no tiene caso cuando no hay pagaré
    l.forEach(id => { q[id] ??= s.dia; }); l.sort((a, b) => !!E[b].urge - !!E[a].urge || q[a] - q[b]);
    if (!E[l[0]].urge && s.dia - (s.enc.ultTrama || 0) < (l.length > 2 ? 1 : 2)) return null;
    const id = l.find(x => !M.vino(cara(x))); if (!id) return null;   // si esa persona ya pasó hoy por aquí, mañana será
    delete q[id]; v[id] = s.enc.ultTrama = s.dia; return id;
  }
  /** Si una visita cabe en el local de hoy. Al Tlalocan solo llega quien es de ahí; a la Casa del Sol se sube por el elevador, así que llega quien te busque.
      en: solo pasa en ese local · dondequiera: pasa en cualquiera · vuelve: quedó de regresar, así que también sube */
  function cabe(id, datos) {
    const e = E[id], t = M.tienda(); if (!e) return false; if (e.en) return e.en === t.id;
    if (!t.reino || e.dios || e.dondequiera || e.lugar === 'plaza') return true;
    return t.id === 'sol' && !!(e.trama || e.trama2 || e.vuelve) || !!GE.P[cara(id, datos)]?.z.includes(t.gente);
  }
  /* Los del más allá no llegan por fama: cada capítulo presenta a los suyos (E[id].cap). Antes de su capítulo, ni se asoman.
     El que no te debe nada regresa pronto; el que ya te debe un favor vuelve a contarte lo que vio aquella noche, y luego de vez en cuando. */
  const ESPANTOS = ['chaneque', 'nahual', 'llorona', 'charronegro', 'luzbel', 'tlaloc', 'xochiquetzal', 'ehecatl', 'quetzalcoatl', 'mictecacihuatl', 'huitzilopochtli', 'xolotl', 'tezcatlipoca'];
  const PRIMERO = ['llorona', 'luzbel', 'tlaloc', 'mictecacihuatl', 'huitzilopochtli'];   // en su capítulo, estos pasan antes que los demás: la historia los necesita
  /** Si hoy te cuenta lo que vio. Los que viven en un reino prefieren contarlo en su casa; si no vas, o si ya fuiste y no se pudo, te lo cuentan acá. */
  const cuenta = id => { const s = S(), t = M.tienda(), z = GE.P[id]?.z || ''; if (!TESTIGOS[id] || !f('verdad') || !debe(id) || s.bar.tes.includes(id)) return false;
    return z ? z.includes(t.gente) && !!t.reino || !t.reino && (s.infinito || (z.includes('4') ? !!s.hist.vivio.tlalocan || s.hist.cap >= 4 : !!s.hist.vivio.sol || s.dia >= D.REGLAS.ultimoDia - 30)) : !t.reino; };
  function espanto() {
    const s = S(), v = s.enc.vistos, h = s.hist, reino = M.enReino(), t = M.tienda();
    if (h.cap === 3 && f('verdad') && !debe('tlaloc') && !reino && !s.infinito && !M.vino('tlaloc') && (v.tlaloc || 0) < s.dia) return 'tlaloc';   // ya sabes la verdad y no le has hecho el favor: viene pronto, para que te alcance a invitar
    const cada = reino ? 1 : Math.max(2, (M.ventaja('penthouse') ? 3 : h.cap >= 3 ? 4 : 6) - (globalThis.BARRIO?.bonos().dios || 0));
    if (s.dia < 6 || s.dia - h.ultDios < cada || !M.prob(reino ? 0.85 : h.cap >= 3 ? 0.6 : 0.5)) return null;
    const pasa = id => { const e = E[id], d = v[id] ? s.dia - v[id] : 99; if (e.cap > h.cap || M.vino(cara(id)) || e.cap === 3 && !v.anselmo2 && !s.infinito || e.cap === 4 && !v.visitaMuerte && !s.infinito) return false;
      return !v[id] || d >= (cuenta(id) ? reino ? 1 : 3 : !debe(id) ? reino ? veces(id) > 3 ? 6 : 2 : 8 : 30); };   // en su casa pasan seguido; si ya vinieron varias veces y nada, se dan su tiempo
    const l = ESPANTOS.filter(id => pasa(id) && (!reino || GE.P[cara(id)].z.includes(t.gente))), nuevos = l.filter(id => !v[id]), fijo = PRIMERO.find(id => nuevos.includes(id) && E[id].cap === h.cap);
    if (!l.length) return null; if (fijo) return fijo;
    const hablan = l.filter(cuenta), deudos = l.filter(id => v[id] && !debe(id)); return M.elegir(nuevos.length && (!hablan.length || M.prob(0.5)) ? nuevos : hablan.length ? hablan : deudos.length ? deudos : l);
  }
  /** Las demás visitas: primero el más allá y luego el barrio. */
  function proximo() {
    const s = S(), v = s.enc.vistos, h = s.hist, marca = id => { v[id] = s.dia; return id; }, otro = espanto();
    if (otro) { h.ultDios = s.dia; return marca(otro); }
    if (M.enReino() || s.dia - s.enc.ultimo < 2 || !M.prob(0.48)) return null;   // a los reinos no llega cualquiera a ver qué pasa
    const ops = Object.entries(E).filter(([id, e]) => e.cada && (!e.calle || M.tienda().calle) && e.si(s) && (!v[id] || s.dia - v[id] >= e.cada) && !(typeof e.cara === 'string' && s.emp.some(x => x.cara === e.cara)) && !M.vino(cara(id)) && !(id === 'proteccion' && (v.confiesa || f('nicanorEnemigo') && s.rep > 35)));
    if (!ops.length) return null;
    const [id] = M.elegir(ops); s.enc.ultimo = s.dia; return marca(id);
  }
  function preparar(id, datos = {}) {
    const e = cuenta(id) ? { ...E[id], ...testimonio(id) } : E[id], quien = cara(id, datos), va = e.variante, texto = M.aqui(e.texto(datos)), ops = e.ops(datos);
    // siempre hay una salida: si nada de lo que se puede contestar está a tu alcance, quedan en verse otro día
    if (!ops.some(o => o.si !== false)) ops.push({ t: 'Decirle que hoy no se puede', a: () => { if (e.trama || e.trama2) M.programar(id, 3, datos); return 'Se asoma a tu caja, ve la pelusa y entiende. «Otro día será.» Se va con paso de visita que vuelve.'; } });
    ops.forEach(o => { const a = o.a; o.t = M.aqui(o.t); if (o.no) o.no = M.aqui(o.no); o.a = () => { falto = false; const t = M.aqui(a()); return falto ? t + ' No traías tanto: pagaste hasta donde alcanzó.' : t; }; });
    return { id, cara: quien, variante: (typeof va === 'function' ? va(datos) : va) ?? 0, quien: GE.P[quien].n, dios: e.dios, historia: !!(e.trama || e.trama2), lugar: e.lugar, voz: e.voz, texto, ops };
  }
  /** Cierra la visita: cuenta las veces que ha pasado cada una. */
  function despedir(id) { if (!E[id]) return; const h = S().hist; h.vis ??= {}; h.vis[id] = (h.vis[id] || 0) + 1; }

  /* ===== capítulos: láminas que se leen antes de la mañana =====
     cada hoja: [fondo, [figuras: quién, gesto, x del centro, escala], texto, voz] */
  const LAMINAS = {
    prologo: { t: 'El empeño del abuelo', hojas: [
      ['lugar/negocio', [['mictlantecuhtli', 'normal', 690, .98]], 'Hace cuarenta años, un Día de Muertos, se fue la luz en el barrio. Y cuentan que la Muerte entró al negocio de tu abuelo Anselmo y pidió un café.', 'cuento-1'],
      ['lugar/negocio', [['mozo', 'piensa', 520, .9], ['mictlantecuhtli', 'piensa', 900, .98]], 'Él no se asustó: le acercó una silla, y regatearon siete horas. ¿Qué regateaban? Eso nadie lo sabe.', 'cuento-2'],
      ['lugar/negocio', [['mictlantecuhtli', 'feliz', 480, .98], ['mozo', 'enojo', 890, .9]], 'Al amanecer, tu abuelo firmó un papel y le dejó empeñado el barrio entero. Unos dicen que lo perdió jugando; otros, que lo vendió. Él nunca contó la verdad.', 'cuento-3'],
      ['tienda/0', [['abuela', 'normal', 690, .86]], 'Tu abuelo murió el mes pasado, mij[o|a]. Te dejó el negocio y también la deuda. Si no la arreglas antes del Día de Muertos, la Muerte se queda con el barrio.', 'cuento-4'],
    ] },
    cap1: { n: 'Capítulo uno', t: 'La herencia', hojas: [['tienda/0', [['abuela', 'feliz', 500, .86], ['michi', '', 900, .5]], 'Te dejó un puesto de lámina, dos chácharas y un gato que manda. Compra barato, vende caro y paga tus cuentas cada semana. Y de aquella noche, no les creas todo a los vecinos.', 'cap-1']] },
    cap2: { n: 'Capítulo dos', t: 'El pagaré', hojas: [['tienda/2', [['licenciado', 'piensa', 470, .84], ['nervioso', 'normal', 910, .84]], 'Ya estás en la Zona Industrial, mij[o|a]. Alguien de aquí guardó el papel que tu abuelo le firmó a la Muerte, pero le falta una hoja. Averigua qué decía.', 'cap-2']] },
    cap3: { n: 'Capítulo tres', t: 'Los que no pagan renta', hojas: [['tienda/4', [['tlaloc', 'normal', 440, .92], ['xochiquetzal', 'feliz', 930, .92]], 'En el Pueblo Mágico, hasta los dioses salen de compras. Ellos sí se acuerdan de aquella noche, pero no la cuentan gratis. Hazles favores, mij[o|a]: los vas a querer de tu lado.', 'cap-3']] },
    cap4: { n: 'Capítulo cuatro', t: 'De tú a tú', hojas: [['tienda/6', [['don', 'piensa', 440, .86], ['mictlantecuhtli', 'normal', 930, .98]], 'Aquí en La Torre vive Don Nicanor, un viejo que ya no puede dormir. Él estuvo aquella noche y algo esconde. Sácaselo pronto, que la Muerte ya viene a cobrar.', 'cap-4']] },
    cap5: { n: 'Lo que contó el gato', t: 'La noche del apagón', hojas: [      // la cuenta el Licenciado: fue el notario y es el único que se acuerda
      ['lugar/aquella', [['gato', 'normal', 330, .74], ['mictlantecuhtli', 'normal', 860, .98]], 'Yo estaba ahí, [joven|señorita], y doy fe. Se fue la luz y todos prendieron velas. Pero en el sótano había catorce cajas de cuetes. La Muerte llegó temprano, con su lista: íbamos a morir todos.', 'verdad-1'],
      ['lugar/aquella', [['mozo', 'piensa', 500, .9], ['mictlantecuhtli', 'feliz', 900, .98]], '[El último|La última] de la lista era usted, que estaba naciendo en el cuarto de atrás. A la Muerte le gustó el café y le dijo a Don Anselmo: «Escoge a uno. Te lo regalo».', 'verdad-2'],
      ['lugar/aquella', [['mozo', 'feliz', 690, .96]], 'Cualquiera habría escogido a su niet[o|a], y ya. Don Anselmo miró la puerta del cuarto, miró la lista y preguntó: «¿Y al mayoreo?»', 'verdad-3'],
      ['lugar/aquella', [['fortuna', 'normal', 200, .68], ['relojero', 'normal', 400, .68], ['maestra', 'normal', 590, .68], ['pinceles', 'normal', 790, .68], ['moza', 'normal', 985, .68], ['gato', 'normal', 1180, .62]], 'Regatearon siete horas, y todos dejamos algo en prenda. Fortuna, su suerte. Don Segundo y Miss Regla, su boda. Pinceles, su firma. Doña Chelo, su último baile. Y un servidor, la voz.', 'verdad-4'],
      ['lugar/aquella', [['socio', 'piensa', 430, .84], ['mozo', 'normal', 850, .94]], 'Nicanor dijo que iba por cigarros y no volvió. Don Anselmo dejó sus recuerdos, uno por año; el último, el nombre de usted. Así nos consiguió cuarenta años más de vida a todos.', 'verdad-5'],
    ] },
  };
  /** El camino de bajada: la línea que no viene en el mapa. Si Xólotl te debe el favor, te da tu boleto de aquella noche. */
  LAMINAS.linea13 = { t: 'Línea 13', b: 'Bajar', baja: true, hojas: [['lugar/anden', [['xolotl', 'feliz', 690, .95]], () => !debe('xolotl')
    ? 'La línea 13 baja derecho y no para. El chofer es un perro pelón que casi no habla. «Guau. Su boleto… Ah, no trae. Hoy pasa de cortesía. Del regreso no sé nada: casi nunca me lo piden.»'
    : S().bar?.tes.includes('xolotl') ? 'La línea 13 baja derecho y no para. Antes de arrancar, Xólotl te da el boleto que te apartó aquella noche. «Nunca lo usó», te dice. Ya está pagado y no trae fecha.'
    : 'La línea 13 baja derecho y no para. «Aquella noche aparté trescientos cuarenta y siete lugares y no subió nadie», te cuenta Xólotl. «Ha sido mi mejor noche.» Te da tu boleto: ya está pagado y no trae fecha.']] };
  LAMINAS.tlalocan = { n: 'Capítulo tres', t: 'El reino del agua', b: 'Entrar', hojas: [['tienda/tlalocan', [['tlaloc', 'feliz', 470, .92], ['ajolote', 'feliz', 930, .8]], 'Te fuiste en trajinera hasta el último canal, mij[o|a], el que no viene en el mapa. Cruzaste una cascada y ahí estaba el Tlalocan, donde nunca deja de llover. Abre con confianza, que te invitaron.', 'reino-1']] };
  LAMINAS.sol = { n: 'Capítulo cuatro', t: 'Arriba del último piso', b: 'Entrar', hojas: [['tienda/sol', [['huitzilopochtli', 'feliz', 470, .92], ['colibri', 'normal', 930, .8]], 'Apretaste el último botón del elevador, mij[o|a], y todavía subió más. Se abrió la puerta y eran las doce del día. Aquí siempre son las doce. Es la Casa del Sol. Los que viven aquí lo vieron todo aquella noche, y como testigos pesan mucho.', 'reino-2']] };
  const FINALES = {
    mesa: { t: 'Un lugar en la mesa', c: 'mictlantecuhtli', g: 'feliz', x: 'La Muerte firma, sopla la tinta y te devuelve el pagaré hecho avioncito. Cada noviembre llega temprano, se limpia los pies y se sienta junto a tu abuelo. Toma tres tazas y repite pan. Esa noche no trabaja: por primera vez tiene a dónde ir.' },
    libre: { t: 'El barrio no se empeña', c: 'anselmo', g: 'feliz', x: 'La Muerte rompe el pagaré en pedacitos y los avienta como confeti. Arriba, el barrio amanece como si nada: ladra un perro, pasa el gas y alguien pide fiado. Tu abuelo no puede volver… pero le dieron permiso cada noviembre, y ya apartó silla.' },
    medias: { t: 'Trato a medias', c: 'mictlantecuhtli', g: 'piensa', x: 'La Muerte se queda con una sola cosa: los lunes. Desde entonces, en el barrio la semana empieza en martes. Nadie los ha reclamado. Doña Chelo dice que fue el mejor negocio de la familia.' },
    nombre: { t: '[El nuevo|La nueva] Colmillo', c: 'anselmo', g: 'normal', x: 'Empeñaste tu nombre y el barrio quedó libre. De día atiendes arriba; de noche, abajo, junto a tu abuelo. En el Mictlán también hace falta quien compre barato y venda caro. Y hay baile los jueves.' },
    perdido: { t: 'Se empeñó el barrio', c: 'mictlantecuhtli', g: 'feliz', x: 'El barrio completo amanece en el Mictlán, con todo y tianguis. Resulta que allá nadie sabía hacer tacos. A la semana ya hay fila, sonidero y vieneviene. La Muerte pide fiado. Tú sigues abriendo la cortina.' },
    quiebra: { t: 'Se bajó la cortina', c: 'abuela', g: 'piensa', x: 'No alcanzó para las cuentas. Doña Chelo dice que tu abuelo tronó dos veces antes de hacerla, y las dos por prestarle al compadre. El pagaré sigue en el cajón. Todavía hay tiempo de volver a empezar.' },
    fortuna: { t: '¡Puro colmillo!', c: 'abuela', g: 'feliz', x: 'Juntaste $25,000,000. En el barrio ya no preguntan por tu abuelo: preguntan por ti, y te piden prestado.' },
    fin: { t: 'Llegó el día', c: 'metalero', g: 'normal', x: 'Cerraste la caja, pusiste café de olla y viste el espectáculo desde tu mostrador, con el gato en las piernas.' },
  };

  /* ===== el diario del abuelo ===== */
  const PAGINAS = [
    { id: 'ido', si: () => true, t: 'Si lees esto, ya me fui', x: 'No llores, mij[o|a]: barre. Hay café en la lata azul. El gato manda. Lo de la deuda te lo explico más adelante, cuando ya no te puedas salir.' },
    { id: 'reglas', si: s => s.dia >= 3, t: 'Reglas del regateo', x: 'Uno: el primero que habla, pierde. Dos: yo siempre hablé primero. Tres: si te dicen «última palabra», todavía hay otra.' },
    { id: 'raros', si: s => s.dia >= 6, t: 'Lo raro se huele', x: 'A veces entra alguien con un tesoro y cree que trae un pisapapeles. No le digas nada. Tampoco le mientas. Tú nada más respira despacio.' },
    { id: 'colmillo', si: s => s.fragmentos.length >= 1, t: 'Mi colmillo', x: 'Este diente me lo bañó en oro la Muerte: es el sello del trato. Lo partí en cuatro: uno lo enterré y los demás los repartí entre gente que no se habla, para que nadie los juntara. Fue mi mejor idea y la más estorbosa.' },
    { id: 'espantos', si: s => s.hist.ultDios > 0, t: 'Los que llegan cuando ya nadie llega', x: 'Si entra alguien y el gato se esconde, no es cliente: es visita. Dale un dulce, préstale un espejo y no te rías de sus orejas. El barrio está lleno de ellos, nada más que son muy discretos.' },
    { id: 'visitas', si: s => s.enc.vistos.tlaloc, t: 'Los de arriba', x: 'A los dioses no se les cobra: se les invita. Se enojan fácil y se contentan más fácil. Uno que te debe un favor vale más que tres que te lo prometen.' },
    { id: 'respiran', si: s => s.inv.some(i => i.magia || i.poder && i.poderSabido), t: 'Los objetos que respiran', x: 'Unos traen suerte. Otros traen dueño. Los malditos pagan muy bien y luego cobran. Con una limpia se les quita lo malo, y también la mitad de lo bueno.' },
    { id: 'firma', si: s => s.enc.vistos.pagare, t: 'Lo que firmé', x: 'No tenía aval, así que puse al barrio. Pensé: en un ratito lo desempeño. Ese ratito ya lleva cuarenta años. Perdóname, Chelo.' },
    { id: 'letra', si: s => s.enc.vistos.charronegro || s.enc.vistos.luzbel, t: 'De los que regalan', x: 'Con el diablo sí se puede negociar. Lo que no se puede es ganarle a la letra chiquita. Si algo te sale gratis, es que el precio eres tú.' },
    { id: 'boletas', si: s => s.enc.vistos.caja, t: 'Siete boletas', x: 'Deber dinero no me quita el sueño. Esas siete boletas, sí. Son de gente que me saluda todos los días y que ya no se acuerda de lo que dejó. Si no alcanzo a devolverlas, te las encargo.' },
    { id: 'solo', si: s => s.hist.cap >= 3 && s.hist.favores.length >= 2, t: 'Testigos', x: 'Esa noche hubo mucha gente, y ninguno se acuerda. Mejor: así no me dan las gracias. Pero si un día te toca regatear con la Muerte, lleva testigos. Entre más raros, mejor: a los raros los respeta mucho.' },
    { id: 'olvido', si: s => s.enc.vistos.recuerdo0 && s.dia > s.enc.vistos.recuerdo0 + 2, t: 'Por si se me va', x: 'Apunto, porque se me va. El café está en la lata azul. El gato no es gato. La señora que viene diario es importante: preguntarle quién es. [El niño|La niña] se llama…' },
    { id: 'enfrente', si: s => s.enc.vistos.renata3 || s.enc.vistos.pinceles3, t: 'Los de enfrente', x: 'El local de la esquina era grande: dos puertas, dos apellidos y una sola caja. Nos peleamos y cada quien jaló con su mitad. Si un día alguien de allá cruza la calle, sírvele café. Aunque sea un Garra. Sobre todo si es un Garra.' },
    { id: 'mayoreo', si: s => s.enc.f.verdad, t: 'Lo que costó', x: 'Trescientos cuarenta y siete vecinos, cuarenta años cada uno. Sale a muy buen precio por cabeza. Es el mejor negocio que he hecho en mi vida, y no se lo puedo presumir a nadie.' },
    { id: 'caracol', si: s => s.enc.f.verdad && s.hist.pag.includes('mayoreo'), t: 'El caracol', x: 'Aquella noche soplé el caracol que me dio un señor con plumas, por si alguien contestaba. Contestaron todos. Nadie traía plan, pero cada quien hizo lo que pudo. Pregúntales qué hicieron: a mí ya se me está borrando.' },
    { id: 'lluvia', si: s => s.hist.invita.tlalocan, t: 'Donde siempre llueve', x: 'Fui una vez, de joven. Ahí uno se enoja y no se puede ir, porque está lloviendo. Así aprendí a regatear: esperando a que se les pase.' },
    { id: 'arriba', si: s => s.hist.invita.sol, t: 'Más arriba del último piso', x: 'Dicen que arriba del último piso hay otro, donde siempre es mediodía. Nunca subí. Me dio pena que se me vieran los remiendos: allá no hay sombra donde esconder nada.' },
    { id: 'nino', si: s => s.enc.f.nombreAbuelo, t: '[El niño|La niña]', x: () => `Se llama ${S().nombre}. Lo escogí yo.` },
    { id: 'nicanor', si: s => s.fragmentos.length >= 3, t: 'Nicanor', x: 'Fuimos compadres. Luego fuimos socios. Luego ya no fuimos. Sé lo que hizo y sé que no duerme. Con eso me basta.' },
    { id: 'risa', si: s => s.hist.cap >= 4, t: 'La risa', x: 'En siete horas de regateo, la Muerte se rio una vez, cuando se me cayó la dentadura. Fue cuando más me bajó. Ahí te lo dejo.' },
    { id: 'ultima', si: s => s.fragmentos.length >= 4 && !s.infinito, t: 'Última hoja', x: 'Si juntaste los cuatro pedazos, ya tienes más colmillo que yo. Ve, siéntate derech[o|a] y no aceptes la primera. Luego me cuentas. Yo invito el café.' },
  ];
  /** Cada mañana aparece, cuando mucho, una hoja nueva. */
  function amanece(aviso) {
    if (puedeBajar() && !f('avisoBajar')) { flag('avisoBajar'); const n = 7 - (globalThis.BARRIO?.devueltas() || 0); aviso(`Ya tienes con qué presentarte ante la Muerte. Baja al Mictlán desde el diario cuando quieras${n ? `, pero todavía ${n === 1 ? 'te falta una boleta por devolver' : `te faltan ${n} boletas por devolver`}` : ''}.`, 'bien'); }
    const s = S(), p = PAGINAS.find(x => !s.hist.pag.includes(x.id) && x.si(s));
    // al Tlalocan no entra cualquiera: si alguien quedó de volver y no puede llegar, Lolo trae el recado (una sola vez por persona)
    if (M.estoy('tlalocan') && s.enc.vistos.lolo1 && s.enc.vistos.lolo1 < s.dia) { const l = s.enc.pend.filter(x => x.dia < s.dia && !x.recado && (E[x.id]?.trama2 || E[x.id]?.vuelve) && !cabe(x.id, x.datos)), q = [...new Set(l.map(x => M.art(GE.P[cara(x.id, x.datos)].n).split(',')[0].replace(/^(El|La|Los|Las|Un|Una) /, y => y.toLowerCase())))];
      l.forEach(x => { x.recado = true; }); if (q.length) aviso(`Lolo trae recado: en la ciudad ${q.length === 1 ? 'te anda' : 'te andan'} buscando ${lista(q)}.`); }
    if (p && (s.dia === 1 || s.dia - (s.hist.ultPag || 0) >= 2)) { s.hist.pag.push(p.id); s.hist.ultPag = s.dia; if (s.dia > 1) aviso(`Apareció otra hoja del diario del abuelo: «${p.t}».`, 'bien'); }
  }
  function metas() {
    const s = S(), h = s.hist, fr = s.fragmentos.length, n = h.favores.length, B = globalThis.BARRIO, dv = B?.devueltas() || 0, pi = s.bar?.pis.length || 0;
    return {
      1: [['Paga tu primera semana', s.stats.semanas >= 1], ['Averigua qué hay en la lata de galletas', !!s.enc.vistos.caja], ['Encuentra el primer pedazo del Colmillo de Oro', fr >= 1], ['Múdate a la Zona Industrial', M.llego('bodega')]],
      2: [['Averigua qué firmó tu abuelo', !!s.enc.vistos.pagare], [`Oye nueve versiones de aquella noche (llevas ${Math.min(9, pi)})`, pi >= 9], ['Consigue el segundo pedazo', fr >= 2], ['Llega al Pueblo Mágico', M.llego('portal')]],
      3: [['Descubre qué pasó aquella noche', !!f('verdad')], [`Devuelve tres boletas (llevas ${Math.min(3, dv)})`, dv >= 3], ...(debe('tlaloc') ? [[`Gánate tres favores del más allá (llevas ${Math.min(3, n)})`, n >= 3]] : [['Gánate el favor de Tláloc', false]]), ['Llega a La Torre con tres pedazos', M.llego('piso30') && fr >= 3]],
      4: [[fr >= 4 ? 'Decide qué hacer con el Colmillo completo' : `Consigue ${fr === 3 ? 'el último pedazo' : `los ${4 - fr} pedazos que faltan`} y decide qué hacer con el Colmillo`, !!s.reliquia], [`Devuelve las siete boletas (llevas ${dv})`, dv >= 7], [`Junta siete testigos (llevas ${Math.min(7, n)})`, n >= 7], [`Baja al Mictlán antes de que acabe el día ${D.REGLAS.ultimoDia}`, !!h.resuelto]],
    }[h.cap];
  }
  const puedeBajar = () => { const s = S(); return !s.infinito && !s.hist.resuelto && s.hist.cap >= 4 && (!!s.reliquia || M.patrimonio() >= D.REGLAS.meta); };

  /* ===== el regateo final =====
     Primero: la Muerte pide el 100 % del barrio. Cada argumento le baja; luego ella te echa algo en cara y sube.
     Después: queda un renglón, el de la tinta fresca. Ese no se arregla con números. */
  function bajar() { const s = S(), antes = s.dia < D.REGLAS.ultimoDia; s.fase = 'mictlan'; if (debe('xolotl')) flag('boleto'); if (!s.hist.mic) s.hist.cola = ['linea13']; s.hist.mic = { pide: 100, pac: 5 + (f('cafeMuerte') ? 1 : 0), usados: [], rep: [], replica: '', antes, dicho: `${antes ? 'Qué temprano. Conmigo nadie llega antes. Yo una vez me adelanté, y mira en qué acabó.' : 'Puntual. Eso me gusta.'} Aquí está el pagaré: un barrio, con calles, puestos y perros. ¿Traes con qué… o vienes a llorar?` }; }
  const conteo = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  function cartas() {
    const s = S(), m = s.hist.mic, u = k => m.usados.includes(k), pat = M.patrimonio(), fr = s.fragmentos.length, fav = s.hist.favores, tes = s.bar?.tes.length || 0, B = globalThis.BARRIO, dv = B?.devueltas() || 0;
    const amigos = M.conocidos().filter(c => c.rel >= 2).length, pc = M.limitar(pat / D.REGLAS.meta, 0, 1), mg = s.inv.filter(i => i.magia).sort((a, b) => a.vf - b.vf)[0];
    const chiste = Math.min(0.95, 0.3 + M.hab('carisma') * 0.03 + (f('chiste') ? 0.25 : 0) + (f('consejo') ? 0.1 : 0)), vol = Math.min(0.75, (B?.pVolado() || 0.5) + (f('suerteDevuelta') ? 0.08 : 0));
    const sello = s.reliquia === 'guardada' || fr >= 4 && !s.reliquia ? 32 : s.reliquia === 'museo' ? 26 : s.reliquia === 'vendida' ? (f('perdon') ? 20 : 0) : fr * 5;
    const L = [
      { k: 'cuentas', t: 'Enseñarle las cuentas', d: `Tu patrimonio: ${M.corto(pat)}`, v: pc >= 1 ? 38 : Math.round(Math.pow(pc, 0.6) * 32), a: () => pc >= 1 ? 'Pone el dedo en el total. Lo recorre dos veces. «El barrio vale veinticinco millones, y tú traes más que eso. Aquí abajo el dinero no corre… pero ya no pareces deudor[|a]: pareces soci[o|a].»' : `Revisa la libreta hoja por hoja. «Empezaste con dos chácharas y un gato. No está mal.»` },
      { k: 'boletas', t: f('copia') ? 'Leerle la cláusula nueve' : 'Poner las boletas en la mesa', d: `Devolviste ${dv} de 7${f('copia') ? '. Traes la copia certificada' : ''}`, v: dv * (f('copia') ? 6 : 4), a: () => f('copia') ? 'La hoja viene mordida, húmeda y con sello. «Las prendas se pueden desempeñar.» Lee de reojo al Licenciado. «Así que te la comiste.» El gato ni parpadea.' : 'Las pones en fila. Las acaricia con un hueso, como quien ve fotos viejas. «Estas las di por perdidas», dice. No suena enojado.' },
      { k: 'sello', t: 'Poner el Colmillo de Oro en la mesa', d: s.reliquia === 'museo' ? 'La doctora te lo prestó una noche' : s.reliquia === 'vendida' ? 'Don Nicanor lo trae' : `Traes ${fr} de 4 pedazos`, v: sello, a: () => sello >= 20 ? 'El sello encaja en el pagaré y el papel tiembla. «Quien lo trae, puede reclamar», lee, muy a su pesar.' : 'Los pedazos no completan la frase. «Vale por un… ¿por un qué?» Pero le hacen ruido.' },
      { k: 'dioses', t: 'Llamar a tus testigos', d: fav.length ? `Te deben ${conteo(fav.length, 'favor', 'favores')}${tes ? `. ${tes === 1 ? 'Uno ya te contó' : tes + ' ya te contaron'} lo que ${tes === 1 ? 'vio' : 'vieron'}` : ''}` : 'Nadie del más allá te debe nada', v: Math.min(36, fav.length * 4 + tes * 2), a: () => `${mayus(lista([...fav.slice(0, 4).map((x, i) => i ? GE.P[x].n.replace(/^(Un|La|El) /, y => y.toLowerCase()) : GE.P[x].n), ...(fav.length > 4 ? [`${fav.length - 4} más`] : [])]))} ${fav.length === 1 ? 'se asoma' : 'se asoman'} entre las veladoras. «¿Todos estos vienen… por ti?» Se acomoda el penacho, con nervios.` },
      { k: 'barrio', t: 'Que hable el barrio', d: `${conteo(amigos, 'compadre', 'compadres')}. Reputación: ${M.reputacion().toLowerCase()}`, v: Math.round(Math.min(18, amigos * 1.1) + M.limitar(s.rep, 0, 100) / 9 + (f('contado') ? 6 : 0)), a: () => f('contado') ? 'De arriba se oye primero un perro, luego un sonidero, luego todos. Ya saben lo que se hizo por ellos aquella noche, y vienen a decirlo. La Muerte se tapa donde irían las orejas.' : 'De arriba se oye algo: primero un perro, luego un sonidero, luego todos. Están diciendo tu nombre. La Muerte se tapa donde irían las orejas.' },
      { k: 'risa', t: 'Contarle un chiste', d: `Probabilidad: ${Math.round(chiste * 100)} %`, v: 20, p: chiste, a: ok => ok ? '«¿Sabes por qué no trabajo los domingos? Porque es el único día que descansan en paz.» Silencio. Le tiembla una costilla. Luego otra. Se ríe hasta que se le cae la mandíbula.' : 'El eco del chiste da tres vueltas y regresa más triste. «Ese me lo sé», dice. Se lo sabía.' },
      ...(B?.hay('volado') ? [{ k: 'volado', t: 'Echarle un volado', d: `Probabilidad: ${Math.round(vol * 100)} %. Si pierdes, sube 10 %`, v: 24, p: vol, pierde: 10, a: ok => ok ? 'La moneda da tantas vueltas que se marea. Cae de canto, lo piensa y se acuesta de tu lado. «En quinientos años no había perdido un volado», dice. Le brillan los huecos.' : 'Cae del lado que no era. La recoge, la limpia y se la guarda. «Yo siempre pido calavera», explica.' }] : []),
      { k: 'regalo', t: mg ? `Regalarle ${minus(M.nombreObjeto(mg))}` : 'Regalarle un objeto con poder', d: mg ? 'Un detalle para la casa' : 'No tienes ninguno', v: mg ? 13 : 0, a: () => { M.quitar(mg.id); return 'Lo pone en una repisa, junto a un reloj sin manecillas. «Hacía siglos que nadie me traía nada. Todos vienen con las manos vacías.»'; } },
      { k: 'colmillo', t: 'Regatearle a puro colmillo', d: 'Se puede repetir', v: Math.round(7 + M.hab('competencia') * 0.7), otra: true, a: () => M.elegir(['«¿Y los perros por qué cuentan doble?» No tiene respuesta. Los tacha.', '«Esa calle está cerrada por obras.» Revisa el mapa. Es cierto. Lleva así once años.', '«Por ese precio, que incluya el flete.» Nadie había pensado en el flete.', '«Quítele el martes, que es de tianguis.» Suspira. Quita el martes.']) },
    ];
    return L.map(c => ({ ...c, off: (!c.otra && u(c.k)) || c.v <= 0, usado: u(c.k) }));
  }
  /** Lo que la Muerte te echa en cara: primero lo que debes de verdad. */
  function replica() {
    const s = S(), m = s.hist.mic, malos = M.conocidos().filter(c => c.rel <= -2), em = s.inv.find(i => M.maldito(i)), fa = s.inv.find(i => i.falso && i.falsoSabido), R = s.bar?.riv;
    return [
      f('cobrado') && ['cobrado', 15, '«Les cobraste cuarenta años de intereses a los tuyos. Ni yo hago eso. Y yo soy yo.»'],
      f('suerteAjena') && ['suerte', 13, '«Esa suerte que traes en la bolsa no es tuya. Huele a señora con prisa.»'],
      s.prestamos.length && ['deuda', 12, '«¿Y estos préstamos del banco? El que debe arriba, debe abajo.»'],
      s.rep < -8 && ['fama', 12, `«Aquí dice que tu fama es de “${M.reputacion().toLowerCase()}”. A mí me suena a aval débil.»`],
      malos.length && ['quejas', Math.min(14, 6 + malos.length * 2), `«${mayus(M.suj(malos[0].nombre))} ya vino a quejarse de ti. Y eso que todavía respira.»`],
      s.bar?.bol.suerte === -1 && ['tia', 11, '«A la tía le debías una suerte. Se te pasó la fecha. A mí nunca se me pasa.»'],
      R?.desde && R.rel <= -4 && ['rival', 9, '«Allá arriba tienes una enemiga, enfrente de tu puerta. ¿Le preguntaste por qué? No. Tu abuelo tampoco.»'],
      em && ['maldito', 9, `«Además tienes en tu bodega ${minus(M.nombreObjeto(em))}. Eso ya era mío.»`],
      fa && ['pirata', 8, '«Y vi piezas pirata en tu vitrina. Aquí abajo todo es original.»'],
      f('abonos') && ['abonos', 8, '«Me preguntaste por los abonos. Te los estuve esperando. Hasta puse una cubetita.»'],
      ['intereses', 9, '«Faltan cuarenta años de intereses. No cobro en dinero, pero cobro.»'],
      ['perros', 8, '«Los perros no entran en el descuento. Me caen bien.»'],
      ['cafe', 7, '«Y aquel café de tu abuelo… estaba bueno, pero no tanto.»'],
      ['silla', 7, '«Esa silla en la que estás también es mía. Y ya la calentaste.»'],
      ['gallo', 6, '«¿Oíste ese gallo? Ese también está en la lista. Y canta feo.»'],
    ].find(x => x && !m.rep.includes(x[0])) || null;
  }
  const lista = M.junta;
  /** Juega un argumento. Devuelve cuánto bajó y, si ya acabó, el final. */
  function argumentar(k) {
    const m = S().hist.mic, c = cartas().find(x => x.k === k); if (!c || c.off || m.fase === 2 || S().hist.resuelto) return null;
    const ok = c.p == null || M.prob(c.p), v = ok ? c.v + (c.otra ? M.entero(-3, 3) : 0) : -(c.pierde || 0);
    m.usados.push(k); m.pac--; m.dicho = c.a(ok); m.pide = Math.min(100, Math.max(0, m.pide - v)); m.bajo = Math.max(0, v); m.subio = 0; m.replica = '';
    if (m.pide <= 0) { renglon(); return { baja: v, ok, renglon: true }; }
    if (m.pac <= 0) return { baja: v, ok, fin: resolver(m.pide <= 30 ? 'medias' : 'perdido') };
    const r = replica(); if (r) { m.rep.push(r[0]); m.replica = r[2]; m.subio = Math.round(r[1] * M.dif().parca); m.pide = Math.min(100, m.pide + m.subio); }
    return { baja: v, ok };
  }
  function resolver(tipo, como = '') { const s = S(); s.hist.resuelto = tipo; s.enc.f.mictlan = true; s.final = { tipo, dia: s.dia, como };
    for (const k of ['fin', ['libre', 'mesa'].includes(tipo) && 'barrio', tipo === 'mesa' && 'mesa']) if (k && !s.logros[k]) s.logros[k] = s.dia; return tipo; }
  const empenarNombre = () => resolver('nombre');
  const cerrarTrato = () => resolver(S().hist.mic.pide <= 30 ? 'medias' : 'perdido');

  /** El barrio ya quedó libre, pero falta un nombre: el último de la lista. */
  function renglon() {
    const m = S().hist.mic; m.fase = 2; m.pide = 0; m.replica = ''; m.subio = 0; m.ultimo = m.dicho;
    m.dicho = f('verdad') ? 'Dobla el pagaré, lo guarda… y lo vuelve a sacar. «El barrio ya quedó libre. Pero falta un nombre: el último de la lista, el de la tinta fresca. Ese todavía me lo deben.» Lo leen los dos al mismo tiempo. Es el tuyo.'
      : 'Dobla el pagaré, lo guarda… y lo vuelve a sacar. «El barrio ya quedó libre, pero falta un nombre: el último de la lista.» Es el tuyo. «¿Nadie te contó? Aquella noche yo venía por todos, y tú estabas naciendo. Tu abuelo no perdió el barrio: lo empeñó para que nadie se muriera.»';
  }
  function salidas() {
    const s = S(), B = globalThis.BARRIO, dv = B?.devueltas() || 0, mesa = f('silla') || f('cafeMuerte'), vol = Math.min(0.75, (B?.pVolado() || 0.5) + (f('suerteDevuelta') ? 0.08 : 0));
    return [
      { k: 'mesa', t: 'Preguntarle qué se le ofrece', d: !mesa ? 'Nunca le serviste un café ni le apartaste silla' : dv < 5 ? `Te cree si devolviste cinco boletas. Llevas ${dv}` : 'Nadie se lo ha preguntado nunca', off: !mesa || dv < 5 },
      { k: 'abuelo', t: 'Que lo diga tu abuelo', d: f('nombreAbuelo') ? 'Él lo escogió, y ya se acordó' : 'Todavía no se acuerda de tu nombre', off: !f('nombreAbuelo') },
      { k: 'boleto', t: 'Enseñarle tu boleto', d: !f('boleto') ? 'No traes boleto de la línea 13' : s.hist.favores.length < 7 ? `Hacen falta siete testigos. Llevas ${s.hist.favores.length}` : 'Dice «Viaje pagado». No trae fecha', off: !f('boleto') || s.hist.favores.length < 7 },
      { k: 'copia', t: 'Leerle la cláusula nueve completa', d: !f('copia') ? 'No traes la copia certificada' : dv < 7 ? `Hacen falta las siete boletas. Llevas ${dv}` : 'Las siete prendas volvieron con sus dueños', off: !f('copia') || dv < 7 },
      ...(B?.hay('volado') ? [{ k: 'volado', t: 'Jugártelo en un volado', d: `Probabilidad: ${Math.round(vol * 100)} %. Si pierdes, te quedas`, p: vol }] : []),
      { k: 'lunes', t: 'Ofrecerle otra cosa: los lunes', d: 'Nadie los va a extrañar' },
      { k: 'firma', t: 'Firmar tú', d: 'El barrio queda libre. Tú, no' },
    ];
  }
  const COMO = {
    mesa: 'Se queda con la pluma en el aire. En todos los siglos, nadie se lo había preguntado. «Una silla», dice al fin, muy bajito. «Que un día, uno nada más, alguien me guarde una silla.»',
    abuelo: 'Tu abuelo sale de entre las veladoras, se quita el sombrero y dice tu nombre completo, sin equivocarse. «Ese no está en venta. Ese lo escogí yo.» La tinta, por fin, se seca.',
    boleto: 'Lo lee por los dos lados. «Viaje pagado. Pagó: Anselmo Colmillo.» Voltea a ver a tus testigos, y todos dicen que sí. Busca la fecha. No trae. «¿Y cuándo lo piensas usar?» «Cuando sea viejit[o|a]», le dices. Le hace un hoyito en la orilla, con mucho cuidado. «Es válido.»',
    copia: '«Vuelvan las siete a sus dueños y el barrio volverá al suyo.» Afuera pasan siete palomas de papel. La Muerte las cuenta. Busca una octava. No hay. «Pues… me ganaron.»',
    volado: 'La moneda sube, sube y no baja. Los dos se asoman. Cae en la taza de café. Águila.',
    pierde: 'La moneda sube, brilla y cae. Sol. Tú ya lo sabías desde que la aventaste. «Fue un gusto», dice la Muerte, y te acerca una silla. La de adentro.',
    lunes: 'Lo piensa. Los huele. «Están usados.» «Pero son muchos», le dices. Tacha tu nombre y escribe: «lunes».',
    firma: 'Firmas en tu propio renglón. No tiembla la mano. Tu abuelo, allá atrás, se tapa los ojos; luego se los destapa, orgulloso.',
  };
  function salir(k) {
    const m = S().hist.mic, o = salidas().find(x => x.k === k); if (m?.fase !== 2 || !o || o.off || S().hist.resuelto) return null;
    const ok = o.p == null || M.prob(o.p), c = ok ? k : 'pierde';
    return resolver({ mesa: 'mesa', boleto: 'libre', abuelo: 'libre', copia: 'libre', volado: 'libre', pierde: 'nombre', lunes: 'medias', firma: 'nombre' }[c], COMO[c]);
  }

  /** «El Tlacuache», un año después: en qué acabó cada quien, según lo que hiciste. */
  function epilogo() {
    const s = S(), b = s.bar, bo = k => b?.bol[k] || 0, fin = s.final?.tipo, R = b?.riv || {};
    return [
      fin === 'medias' && ['Se confirma: nadie extraña los lunes', 'La oficina de quejas atiende los lunes, así que no hay quejas.'],
      fin === 'perdido' && ['La línea 13 ya sale en el mapa', 'Por fin trae nombre y color. Va llena, y todavía cabe uno más.'],
      fin === 'nombre' && ['En El Colmillo atiende el gato', 'De noche se oye regatear debajo del piso. Van ganando los nuestros.'],
      fin === 'mesa' && ['Este noviembre nadie se murió', 'Los doctores no se lo explican. Doña Chelo sí, pero nada más sonríe y lava tres tazas.'],
      f('contado') && ['Ponen placa en la plaza', '«Aquí se regatearon cuarenta años. Se logró.» Ya la quieren empeñar.'],
      f('callado') && ['Amanecen veladoras en una puerta', 'Nadie dice por qué. Todos saben.'],
      f('cobrado') && ['Sube el fiado', 'El barrio terminó de pagar una deuda que nunca fue suya. Saludan, pero de lejos.'],
      f('aliada') && ['«Colmillo y Garra» cumple un año', 'Un letrero, dos cajas y un solo pleito, que ya es patrimonio del barrio.'],
      f('rivalAmiga') && ['Sigue la guerra de precios', 'Los vecinos piden que no se arreglen nunca. Las dos banquetas están limpísimas.'],
      !f('aliada') && !f('rivalAmiga') && R.desde && ['Casa Garra abre sucursal', 'Queda enfrente de la otra. Renata compite contra ella misma y va perdiendo.'],
      bo('amistad') === 3 && ['Don Nicanor ya duerme', 'Su nieta dice que ronca. A veces cuenta hasta catorce y luego se ríe.'],
      bo('amistad') !== 3 && s.enc.vistos.confiesa && ['Se oye contar de noche', 'Uno, dos, tres… hasta catorce. Nadie le contesta.'],
      bo('boda') === 3 && ['Un año de casados', 'Don Segundo llegó a tiempo al aniversario. Miss Regla le puso nueve punto ocho: traía la corbata chueca.'],
      bo('suerte') === 3 && ['Tía Fortuna gana otro refrigerador', 'Es el quinto. Suplica que ya no le vendan boletos.'],
      (bo('suerte') === -1 || f('suerteAjena')) && ['Cierran un bache y se abre otro', 'Tía Fortuna estrenó los dos. En El Colmillo, en cambio, todo sale redondito.'],
      bo('firma') === 3 && ['Firma su primera barda', 'La firma de Serafín Bermellón mide cuatro metros. La barda, cinco.'],
      bo('baile') === 3 && ['Baile de feria', 'Doña Chelo abre pista abrazada del aire. Hay quien jura que el aire trae sombrero.'],
      bo('voz') === 3 && ['Reabre la Notaría Trece', 'Horario: de sol a sol, si hay sol. El Lic. Bigotes cobra en sobres del húmedo.'],
      bo('recuerdos') === 3 && ['Un fantasma que saluda por nombre', 'En El Colmillo espantan, pero con mucha educación. Se sabe hasta el segundo nombre de todos.'],
      f('tandaBarrio') && ['Nadie vendió', 'La fonda, la peluquería y el puesto de Doña Petra siguen donde estaban, y con los mismos precios de antes de la inflación.'],
      f('fonda') && ['La fonda tiene [nuevo dueño|nueva dueña]', 'Es quien atiende El Colmillo. Lava trastes los martes.'],
      s.reliquia === 'museo' && ['El museo rompe récord', 'La pieza más vista es el Colmillo de Oro. La segunda, una dentadura que nadie reclama.'],
      s.hist.vivio.tlalocan && ['Llueve parejito en la milpa', 'Don Chuy mandó una canasta de elotes a un canal que no viene en el mapa. Se la regresaron vacía, mojada y con las gracias.'],
      s.hist.vivio.sol && ['El elevador de La Torre tiene un botón de más', 'El técnico ha subido tres veces a revisarlo. Baja bronceado y no quiere hablar del tema.'],
      s.hist.favores.length >= 7 && ['Reportan a un señor de plumas en el fútbol', 'Venía con otro de penacho y con un perro que hablaba. Pagaron su boleto.'],
    ].filter(Boolean);
  }

  /* ===== frases del regateo =====
     Cuando van dos juntas, la primera es para quien habla de usted y la segunda para quien habla de tú: nadie cambia a media plática. */
  const TUTEA = new Set('abuela nervioso ricachon punk motociclista coleccionista danzante fifi bruja luchador estrella catrina tehuana abuelo norteno hacker marifer viejito quinceanera novia luchadora sonidero influencer cripto poeta pachuco renata don arqueologa tlaloc quetzalcoatl ehecatl huitzilopochtli xochiquetzal llorona chaneque ajolote anselmo charronegro luzbel mictecacihuatl mictlantecuhtli tezcatlipoca'.split(' '));   // lo revisa pruebas/tuteo.js: alguien nuevo que hable de tú va aquí
  const F = {
    saludoCompra: ['Vendo esto: {o}. Pido {p}.', ['Esto era de la familia. {p} y es suyo.', 'Esto era de la familia. {p} y es tuyo.'], ['¿Cuánto me da? Yo digo que {p}.', '¿Cuánto me das? Yo digo que {p}.'], ['Se lo dejo en {p}, y porque me cayó bien.', 'Te lo dejo en {p}, y porque me caíste bien.'], ['Mire nada más qué belleza. {p}.', 'Mira nada más qué belleza. {p}.'], ['Esto me estorba en la sala. {p} y me ayuda a cargarlo.', 'Esto me estorba en la sala. {p} y me ayudas a cargarlo.'], ['No me haga llorar: {p}.', 'No me hagas llorar: {p}.'], ['Mi cuñado dice que vale el doble. Yo le pido {p}.', 'Mi cuñado dice que vale el doble. Yo te pido {p}.'], 'Casi ni se usó. Bueno, casi. {p}.', ['{p}. Y le regalo la bolsa.', '{p}. Y te regalo la bolsa.'], 'Esto lo traigo en remate: {p}.', 'En la tele dieron {p} por algo igualito.', ['No pregunte cuánto me costó. Pregunte cuánto quiero: {p}.', 'No preguntes cuánto me costó. Pregunta cuánto quiero: {p}.'], ['Con {p} me salva la quincena.', 'Con {p} me salvas la quincena.'], 'Esto tiene su historia, pero la cobro aparte. {p}.', 'Iba a regalar esto, pero me arrepentí a tiempo. {p}.', 'Ya no me cabe ni un alfiler en la casa. {p}.', ['Límpiele tantito y brilla. {p}.', 'Límpiale tantito y brilla. {p}.'], ['Hágame una oferta decente. Empiezo yo: {p}.', 'Hazme una oferta decente. Empiezo yo: {p}.'], ['Por {p} se lo lleva con todo y polvo.', 'Por {p} te lo llevas con todo y polvo.']],
    hallazgo: ['Esto lo usábamos para atorar la puerta. ¿Qué, {p}?', 'Salió del cuarto de los triques. Con {p} me voy feliz.', 'Mi tía iba a tirar esto. ¿{p} será mucho?', 'No sé ni qué es, pero pesa. {p}.', ['Los niños jugaban a la comidita con esto. {p} y se lo lleva.', 'Los niños jugaban a la comidita con esto. {p} y te lo llevas.'], 'Venía de pilón en una mudanza. ¿{p}?', 'Ni sabía que lo teníamos. ¿{p} está bien?', 'Me lo encontré barriendo. {p}, y ya es mucho.'],
    saludoVenta: [['Me interesa eso: {o}. Le doy {p}.', 'Me interesa eso: {o}. Te doy {p}.'], '¿Cuánto por eso? Traigo {p}.', 'Eso lo vi desde {la banqueta}. ¿{p}?', 'Mi casa necesita eso. Ofrezco {p}.', 'Es para un regalo. Con {p} quedo bien.', 'Desde que entré me está mirando. {p}.', '{p} en efectivo, sin moñito.', 'En casa de mi abuela había algo igualito. ¿{p}?', ['Se me antojó eso. ¿{p} y me lo envuelve?', 'Se me antojó eso. ¿{p} y me lo envuelves?'], 'Traigo {p} y muchas ganas.', 'Rompí el cochinito por eso. Traigo {p}.', ['¿Eso se vende o nomás lo presume? Le doy {p}.', '¿Eso se vende o nomás lo presumes? Te doy {p}.'], 'Eso ya tiene su lugar en mi casa. ¿{p}?', '¿Cuánto es lo menos? Yo digo que {p}.', ['Mi primo me presume algo así cada domingo. Le doy {p}.', 'Mi primo me presume algo así cada domingo. Te doy {p}.'], 'Vengo nada más a ver… y a ofrecer {p}.', ['Eso no trae letrero con el precio. ¿Le parece {p}?', 'Eso no trae letrero con el precio. ¿Te parece {p}?'], ['Si me dice que sí, me hace el día. {p}.', 'Si me dices que sí, me haces el día. {p}.']],
    gusto: [['¡No me diga que tiene {o}! Llevo años buscando algo así. {p}.', '¡No me digas que tienes {o}! Llevo años buscando algo así. {p}.'], ['Eso es lo mío. {p}, y no me vea con esa cara.', 'Eso es lo mío. {p}, y no me veas con esa cara.'], 'De esto sí sé. Empiezo con {p}.', ['Ya decía yo que hoy era mi día. Le doy {p}.', 'Ya decía yo que hoy era mi día. Te doy {p}.'], 'Disimulo muy mal, ¿verdad? {p}.', 'De esto junto desde hace años. {p}.', '¡Ay, mi corazón! Eso me hace falta. {p}.'],
    saludoEmpeno: [['Esto no lo quiero vender, solo empeñar. ¿Me presta {p}?', 'Esto no lo quiero vender, solo empeñar. ¿Me prestas {p}?'], ['Vuelvo por lo mío, se lo juro. Necesito {p}.', 'Vuelvo por lo mío, te lo juro. Necesito {p}.'], 'Es un apuro chiquito. Con {p} salgo.', ['Esto me lo cuida mucho. {p} y regreso el viernes.', 'Esto me lo cuidas mucho. {p} y regreso el viernes.'], 'Se me juntaron la luz, el gas y mi suegra. ¿{p}?', ['Le dejo esto en prenda: {o}. {p}, nada más.', 'Te dejo esto en prenda: {o}. {p}, nada más.'], 'Es en lo que cae la quincena. Con {p} la libro.', ['Guárdeme esto y no lo preste. Necesito {p}.', 'Guárdame esto y no lo prestes. Necesito {p}.'], ['Usted cuida esto y yo cuido mi palabra. ¿{p}?', 'Tú cuidas esto y yo cuido mi palabra. ¿{p}?'], ['Se me descompuso el refri con todo y mole. ¿Me presta {p}?', 'Se me descompuso el refri con todo y mole. ¿Me prestas {p}?'], 'Me toca la tanda hasta el otro mes. ¿{p} mientras?', ['No le diga a nadie que vine. {p} y regreso.', 'No le digas a nadie que vine. {p} y regreso.']],
    bien: [['Siempre me trata bien aquí. ', 'Siempre me tratas bien. '], 'Qué gusto volver. ', ['Le dije a mi primo que viniera con usted. ', 'Le dije a mi primo que viniera contigo. '], ['¿Ya vio que regresé? ', '¿Ya viste que regresé? '], 'Aquí sí me saludan por mi nombre. ', 'Mis pies ya se saben el camino. ', 'Ya hasta el gato me conoce. ', '¿Qué hay de nuevo? Digo, de viejo. ', ['No me diga que me extrañó. ', 'No me digas que me extrañaste. '], 'Vengo tanto que ya debería pagar renta. ', ['Usted y yo ya nos entendemos. ', 'Tú y yo ya nos entendemos. '], 'Buenas, buenas. ¿Se puede? ', 'Aquí ando otra vez. '],
    caro: ['La otra vez me salió carito, ¿eh? ', ['Hoy sí hágame buen precio, no como antes. ', 'Hoy sí hazme buen precio, no como antes. '], 'Vengo con la cartera agarrada. ', 'Todavía no confieso en mi casa lo que pagué. ', 'Mi cartera pidió no venir. '],
    falso: [['No se me olvida lo que me vendió. ', 'No se me olvida lo que me vendiste. '], ['Más le vale que esto sí sea de verdad. ', 'Más te vale que esto sí sea de verdad. '], 'Hoy traje lentes. ', 'Ya me aprendí a qué huele el pegamento. ', 'Esta vez hasta lupa traje. '],
    insulto: [['Ojalá hoy ande de mejor humor con los precios. ', 'Ojalá hoy andes de mejor humor con los precios. '], 'Nomás vengo porque me queda de paso. ', 'Todavía me arde lo de la otra vez. ', ['Dije que no volvía. Y mire. ', 'Dije que no volvía. Y mira. '], ['Vengo en son de paz. No la desperdicie. ', 'Vengo en son de paz. No la desperdicies. ']],
    contraCompra: [['Mmm. No se emocione: {p}.', 'Mmm. No te emociones: {p}.'], 'Le bajo a {p}.', 'No, no. {p}, y salgo perdiendo.', '¿Y si lo dejamos en {p}?', 'Mi última… bueno, casi última: {p}.', ['Me está quitando el pan. {p}.', 'Me estás quitando el pan. {p}.'], ['Ni usted ni yo: {p}.', 'Ni tú ni yo: {p}.'], '{p}, y ya no le muevo.', ['Por ser usted, {p}.', 'Por ser tú, {p}.'], 'Le quito tantito: {p}.', ['Ya me puso a sudar. {p}.', 'Ya me pusiste a sudar. {p}.'], 'A ver, {p} y que nadie llore.', ['{p}, y le incluyo la bendición.', '{p}, y te incluyo la bendición.'], ['Haga de cuenta que es su cumpleaños: {p}.', 'Haz de cuenta que es tu cumpleaños: {p}.'], 'Bueno, {p}, pero que no se entere mi familia.', ['{p}, y conste que usted me cae bien.', '{p}, y conste que me caes bien.'], 'Me duele, pero {p}.', '{p}, y me voy antes de arrepentirme.', 'Está bien: {p}. Pero lo digo con tristeza.', 'Con {p} ya no gano, pero me desahogo.'],
    contraVenta: ['Le subo a {p}.', 'Está pesado. ¿{p}?', 'Hasta {p} llego hoy.', 'Me queda para el camión. {p}.', ['Ándele, {p}.', 'Ándale, {p}.'], 'Rasco la bolsa y salen {p}.', '{p}, y me ahorro el postre.', ['Que sean {p}, y me echa la bendición.', 'Que sean {p}, y me echas la bendición.'], 'Encontré un billete en la otra bolsa: {p}.', 'Me aprieto el cinturón: {p}.', '{p}, y hoy no ceno.', ['¿{p} y le barro {la banqueta}?', '¿{p} y te barro {la banqueta}?'], ['A ver, {p}. Pero sonría.', 'A ver, {p}. Pero sonríe.'], '{p}, y me regreso caminando.', ['Le junto {p}, contando las monedas.', 'Te junto {p}, contando las monedas.'], '{p}. Era para la luz, pero ni modo.', 'Subo a {p}, y ya me tiemblan las manos.', ['¿{p} y me lo envuelve bonito?', '¿{p} y me lo envuelves bonito?'], '{p}, y no le digo a nadie en mi casa.'],
    // no se movió: porque le repetiste lo mismo, porque te echaste para atrás o porque todavía no le alcanza para moverse
    repite: [['Eso ya me lo dijo. Yo sigo en {p}.', 'Eso ya me lo dijiste. Yo sigo en {p}.'], ['Muévale usted y le muevo yo. {p}.', 'Muévele tú y le muevo yo. {p}.'], ['¿Se le rayó el disco? {p}.', '¿Se te rayó el disco? {p}.'], ['Si usted no se mueve, yo menos. {p}.', 'Si tú no te mueves, yo menos. {p}.'], '¿Otra vez lo mismo? Pues yo también: {p}.', ['Ya le oí a la primera. {p}.', 'Ya te oí a la primera. {p}.'], 'Yo ya puse de mi parte. {p}.', ['Ese número ya me lo sé. Dígame otro. {p}.', 'Ese número ya me lo sé. Dime otro. {p}.']],
    atras: ['¿Cómo que para atrás? Así no se vale. {p}.', ['Hace rato iba mejor. {p}.', 'Hace rato ibas mejor. {p}.'], ['No me mueva la portería. {p}.', 'No me muevas la portería. {p}.'], 'Vamos como el cangrejo. {p}.', ['¿Se arrepintió? Yo también puedo. {p}.', '¿Te arrepentiste? Yo también puedo. {p}.'], 'Eso fue para el otro lado. {p}.'],
    firme: ['Aguanto en {p}.', ['Acérquese otro poquito. Sigo en {p}.', 'Acércate otro poquito. Sigo en {p}.'], 'Todavía no me convence. {p}.', 'Por ahora, {p}.', 'Lo pienso y no me sale. {p}.', 'Le busco y no encuentro de dónde. {p}.'],
    cerca: ['Ya casi. {p}.', 'Nos estamos entendiendo. {p}.', ['Póngale tantito: {p}.', 'Ponle tantito: {p}.'], 'Ya huele a trato. {p}.', 'Por ahí va la cosa: {p}.', 'Ya merito. {p}.', 'Caliente, caliente. {p}.', 'Estamos a nada. {p}.', 'Un pasito más. {p}.', ['Si le sigue, me convence. {p}.', 'Si le sigues, me convences. {p}.'], 'Ya nada más falta el abrazo. {p}.', 'Falta una nadita. {p}.', ['Ya casi le digo que sí. {p}.', 'Ya casi te digo que sí. {p}.'], 'Ya mero nos damos la mano. {p}.'],
    insultoCompra: [['¿Me vio cara de rebaja? {p}.', '¿Me viste cara de rebaja? {p}.'], '¡Eso ni para el estuche! {p}.', 'Voy a hacer como que no oí. {p}.', '¡Ni que fuera pirata! {p}.', '¿Con eso qué hago, un taco? {p}.', ['Se me hace que le faltó un cero. {p}.', 'Se me hace que te faltó un cero. {p}.'], '¡Con eso no compro ni la envoltura! {p}.', '¿Ya incluye la ofensa? {p}.', '¡Uy! ¿Y las gracias también son aparte? {p}.', 'Eso es propina, no oferta. {p}.'],
    insultoVenta: ['¿Incluye la tienda? {p}.', 'Con eso me compro otra tienda. {p}.', '¡Ah, caray! ¿Es de oro o qué? {p}.', '¿Y viene con chofer? {p}.', ['¡Deme una silla, que me caigo! {p}.', '¡Dame una silla, que me caigo! {p}.'], ['Se le fue un cero, ¿verdad? {p}.', 'Se te fue un cero, ¿verdad? {p}.'], 'Ni con tres tandas. {p}.', '¿Eso es el precio o el teléfono? {p}.', '¡Uy! ¿Y por verlo cuánto cobran? {p}.', '¿Eso es a meses o a siglos? {p}.'],
    ultima: [['Última palabra: {p}. Lo toma o lo deja.', 'Última palabra: {p}. Lo tomas o lo dejas.'], '{p}. Ni un peso más de plática.', 'Ya me cansé. {p} y cerramos.', ['Mire, {p} o me voy a mi casa.', 'Mira, {p} o me voy a mi casa.'], 'Hasta aquí llegué: {p}.', ['{p}, y mire que ya voy en la puerta.', '{p}, y mira que ya voy en la puerta.'], 'Esta sí es la buena: {p}.', 'De aquí no me muevo: {p}.', '{p}, y es lo último que digo.'],
    trato: ['¡Trato hecho!', 'Cerrado, y sin factura.', 'Órale pues, venga esa mano.', ['Hecho. Usted sí sabe.', 'Hecho. Tú sí sabes.'], '¡Ya estuvo!', 'Pues ya qué. ¡Hecho!', '¡Así sí!', 'Ya se hizo la machaca.', '¡Ya quedó!', '¡Eso! Así da gusto.'],
    seva: ['¡Con permiso!', 'Mejor me voy a la competencia.', 'Así no se puede. Adiós.', 'Se acabó. Buenas tardes.', 'Me voy, y me voy con sentimiento.', ['Ahí nos vemos. Cuando se le pase.', 'Ahí nos vemos. Cuando se te pase.']],
    rechazo: ['Bueno, ni modo.', 'Otro día será.', ['Usted se lo pierde.', 'Tú te lo pierdes.'], 'Ahí para la otra.', 'Ni hablar. Con permiso.', 'Me voy como llegué.', ['Piénselo. Yo también lo voy a pensar.', 'Piénsalo. Yo también lo voy a pensar.'], 'Sale, pues. Nos vemos.'],
    hipnosis: ['¿Eh? ¿Dónde…? Ah, sí. {p}.', ['Perdón, ¿ya le había dicho mi precio? {p}.', 'Perdón, ¿ya te había dicho mi precio? {p}.']],
    reconoce: ['Un momento… ¡esto es falso! No nací ayer. Qué vergüenza de tienda.', '¿Esto? ¿Original? ¡Si todavía huele a pegamento!'],
    rescate: [['¡Le dije que volvía! Aquí están sus {p}.', '¡Te dije que volvía! Aquí están tus {p}.'], ['Vengo por lo mío. Sus {p}, completitos.', 'Vengo por lo mío. Tus {p}, completitos.'], ['Cobré la tanda. Tenga sus {p}.', 'Cobré la tanda. Ten tus {p}.'], ['¿No le hizo falta? A mí sí. {p}, como quedamos.', '¿No te hizo falta? A mí sí. {p}, como quedamos.'], 'Prometí volver, y cumplí. {p}.', ['Hasta soñé con este día. Tenga: {p}.', 'Hasta soñé con este día. Ten: {p}.'], ['Aquí está lo suyo, y deme lo mío. {p}.', 'Aquí está lo tuyo, y dame lo mío. {p}.']],
    // se enojó, salió, le cayó el agua encima y regresa a darte otra oportunidad
    escampa: ['Ya me iba… pero está lloviendo. ¿En qué estábamos? {p}.', ['Me mojé hasta el coraje. Ya se me pasó. {p}, y sígale.', 'Me mojé hasta el coraje. Ya se me pasó. {p}, y síguele.'], ['Llueve horrible. Hágame otra oferta en lo que escampa. {p}.', 'Llueve horrible. Hazme otra oferta en lo que escampa. {p}.'], 'Salí, me empapé y volví. No digamos nada. {p}.', ['Nada más porque está lloviendo, ¿eh? {p}. A ver, dígame.', 'Nada más porque está lloviendo, ¿eh? {p}. A ver, dime.'], 'Se me quitó lo enojado. Se me quitó hasta el peinado. {p}.'],
    // lo mismo, pero en la Casa del Sol, donde nunca llueve: la nube de Tláloc te viene siguiendo
    nube: [['¿Lluvia, aquí arriba? Esa nube viene con usted. {p}.', '¿Lluvia, aquí arriba? Esa nube viene contigo. {p}.'], ['Primera vez que llueve aquí. Me regresé a contárselo. {p}.', 'Primera vez que llueve aquí. Me regresé a contártelo. {p}.'], ['Me llovió en plena Casa del Sol. Dígale a Tláloc que ya. {p}.', 'Me llovió en plena Casa del Sol. Dile a Tláloc que ya. {p}.'], 'Allá afuera llueve con sol: se ha de estar casando una venada. {p}.'],
    // el precio a secas: va después de lo que dijo con su propia voz
    pide: ['¿{p}?', 'Digamos {p}.', 'Que sean {p}.', 'Pongamos {p}.', '¿Y si son {p}?', '¿Qué tal {p}?', 'Yo digo {p}.', '{p}, pues.', 'A ver: {p}.', 'Dejémoslo en {p}.'],
    pideCerca: ['{p}.', '¿{p}?', '{p} y listo.', 'Con {p} cerramos.', 'Que sean {p}.', '{p} y ya.'],
    pideFirme: ['Sigo en {p}.', '{p}, como hace rato.', 'No le muevo: {p}.', ['{p}. Le toca a usted.', '{p}. Te toca a ti.'], 'Igual: {p}.'],
    pideNo: ['Mejor {p}.', 'Yo digo {p}.', 'Otra vez: {p}.', 'Hablando en serio: {p}.', 'Empecemos de nuevo: {p}.'],
  };
  // Silvano no habla: lo actúa
  const MIMO = {
    escampa: ['(Entra escurriendo. Exprime un sombrero que no trae. Dibuja {p} con el dedo mojado.)'],
    saludoCompra: ['(Jala una cuerda invisible. Llega: {o}. Dibuja {p} en el aire.)', '(Te enseña la pieza, se limpia una lágrima y levanta los dedos: {p}.)'], hallazgo: ['(Se encoge de hombros. No sabe qué es. ¿{p}?)'],
    saludoVenta: ['(Apachurra la nariz contra un vidrio que no existe. Ofrece {p}.)', '(Señala la pieza, luego su corazón, luego su cartera flaquita: {p}.)'], saludoEmpeno: ['(Se despide de la pieza con un pañuelo. Pide {p}. Promete volver.)'], gusto: ['(Ve la pieza y se le para el corazón. Se da cuerda y ofrece {p}.)', '(Se hinca, manda un beso y voltea sus bolsas al revés: {p}.)'],
    contraCompra: ['(Empuja una pared muy pesada. Queda en {p}.)'], contraVenta: ['(Sube una escalera invisible hasta {p}.)'], cerca: ['(Junta dos dedos: falta poquito. {p}.)'], repite: ['(Se vuelve estatua. Ni parpadea. {p}.)'], atras: ['(Camina para atrás, igual que tú, y niega con el dedo. {p}.)'], firme: ['(Se recarga en una pared que no está. Sigue en {p}.)'], insultoCompra: ['(Se desmaya. Se levanta. {p}.)'], insultoVenta: ['(Se arranca el sombrero, que no trae. {p}.)'],
    ultima: ['(Cruza los brazos y cierra una puerta que no está. {p}.)'], trato: ['(¡Salta! ¡Abraza el aire! ¡Trato!)'], seva: ['(Se va contra el viento. No hay viento.)'], rechazo: ['(Se le cae una flor invisible.)'], hipnosis: ['(Parpadea. Se busca las manos. {p}.)'], reconoce: ['(Señala la pieza. Se tapa la nariz.)'], rescate: ['(Te entrega {p} y abraza su pieza.)'],
  };
  const azar = a => a[Math.floor(Math.random() * a.length)];
  // frases propias que solo quedan según a qué vienen (compra: te venden, venta: te compran). s saluda, t cierra trato, e se enoja
  const SOLO = {
    chamaco: { s: 'venta' }, ropavejero: { s: 'venta' }, candidato: { s: 'venta' }, repartidor: { s: 'compra' }, taxista: { s: 'compra' }, cripto: { s: 'venta', t: 'compra' },
    fifi: { t: 'venta' }, coleccionista: { t: 'venta' }, hacker: { t: 'venta' }, quinceanera: { t: 'venta', e: 'venta' }, velador: { t: 'compra empeno' }, turista: { e: 'venta' }, wixarika: { e: 'compra empeno' }, cura: { e: 'compra empeno' },
  };
  const queda = (id, q, modo) => !modo || !SOLO[id]?.[q] || SOLO[id][q].includes(modo);
  // frases generales que no le quedan a cualquiera ni a cualquier pieza (t: qué pieza es, de: quién habla, modo: a qué viene)
  const GRANDE = 'rockola gramofono maquina coser busto baul silla arbolvida tele piedrasol campana telescopio globo'.split(' ');
  const PESA = 'busto piedrasol meteorito molcajete plancha campana lingotes craneo trofeo maquina coser baul tele'.split(' ');
  const COCINITA = 'vasija molcajete caracol huevo muneca moneda lingotes milagro silbato trompo zapatilla amuleto faraon vinilo'.split(' ');
  const SIN_SUEGRA = 'cura monja chamaco quinceanera novia marifer maestra relojero abuela viejito tlaloc quetzalcoatl ehecatl huitzilopochtli xochiquetzal llorona chaneque ajolote'.split(' ');
  const SOLO_SI = [
    [/esto sí sea de verdad|cartera|lentes|lupa/, o => !o.modo || o.modo === 'venta'], [/estorba en la sala/, o => GRANDE.includes(o.t)],
    [/atorar la puerta|pero pesa/, o => PESA.includes(o.t)], [/a la comidita/, o => COCINITA.includes(o.t) && o.de !== 'llorona'], [/mi suegra/, o => !SIN_SUEGRA.includes(o.de)],
  ];
  /** Los que viven en los reinos no hablan como los del barrio: lo que dicen al vender, al comprar y al empeñar. */
  const PROPIAS = {
    tlaloc: { saludoCompra: ['Esto lo bajó la corriente y nadie ha venido a reclamarlo. {p}.', 'Está tantito mojado. Aquí, ¿qué no? {p}.'], saludoVenta: ['Eso me sirve para ponerlo debajo de una gotera. {p}.', 'Te doy {p}, y hoy nada más chispea.'], saludoEmpeno: ['Es en lo que junto para otra nube. ¿{p}?'], escampa: ['Ya me iba… y me llovió. A mí. Me lo merezco. {p}.'] },
    quetzalcoatl: { saludoCompra: ['Me lo regalaron la última vez que volví. {p}.', 'Lo traigo arrastrando desde hace siglos. {p}.'], saludoVenta: ['Esssso no existía cuando me fui. {p}.', 'Antes te lo pagaba con cacao. Ahora, {p}.'], saludoEmpeno: ['Voy a hacer un viaje, y esta vez sssí vuelvo pronto. ¿{p}?'], nube: ['Esssa nube te viene siguiendo. Se ha de haber encariñado. {p}.'] },
    ehecatl: { saludoCompra: ['Esto venía volando y lo caché. {p}.', 'Lo traje por el aire desde Veracruz y ni se despeinó. {p}.'], saludoVenta: ['Lo vi al pasar, a ochenta por hora. ¿{p}?', '{p}, y cierra la puerta, que me salgo.'], saludoEmpeno: ['Guárdamelo, que conmigo todo sale volando. ¿{p}?'], nube: ['Le soplé a la nube y no se va. Viene contigo, ¿verdad? {p}.'] },
    huitzilopochtli: { saludoCompra: ['¡ESTO LO GANÉ EN UNA BATALLA! O en una rifa, ya no me acuerdo. ¡{p}!', '¡Con esto espanté a cuatrocientas estrellas! ¡{p}!'], saludoVenta: ['¡ESO! ¡Eso quiere el Sol! ¡{p}!', '¡Te doy {p} y te quito las nubes una semana!'], saludoEmpeno: ['¡Me falta para el desayuno! ¿{p}?'], nube: ['¿QUIÉN METIÓ UNA NUBE A MI CASA? …¡{p}!'] },
    xochiquetzal: { saludoCompra: ['Lo adorné yo, criatura. Antes era feo. {p}.', 'Me lo dio un enamorado. Uno de tantos. {p}.'], saludoVenta: ['A eso le hace falta una flor, pero me gusta. {p}.', 'Las mariposas ya lo escogieron. Yo nada más pago: {p}.'], saludoEmpeno: ['Cuídamelo como a una maceta, criatura. ¿{p}?'], nube: ['¡Agua, por fin! Me quedo tantito, que me hace bien. {p}.'] },
    llorona: { saludoCompra: ['Esto me pone triste cada vez que lo veo. {p}… y quédatelo.', 'Lo lavé con lágrimas y quedó rechinando. {p}.'], saludoVenta: ['Eso me hizo suspirar, y mis suspiros se oyen. {p}.', '¿{p}? Dime que sí, que si no ya sabes cómo me pongo.'], saludoEmpeno: ['Si me lo llevo, lo voy a mojar. ¿{p} y me lo cuidas?'], escampa: ['Allá afuera, con la lluvia, ni se nota que lloro. Así qué chiste. {p}.'] },
    nahual: { saludoCompra: ['Lo desenterré yo mismo. Digo… lo encontré. {p}.', 'Lo cargué con el hocico. Digo, con la mano. {p}.'], saludoVenta: ['Eso huele a casa ajena. Me gusta. {p}.', 'Le doy {p}, y no me lo aviente, que voy por él.'], saludoEmpeno: ['Cuídemelo antes de que me dé por morderlo. ¿{p}?'], escampa: ['Perdone el olor: es perro mojado. ¿En qué estábamos? {p}.'] },
    chaneque: { saludoCompra: ['Me lo encontré en tu… en un lugar. {p}.', 'Lo escondí tan bien que tardé cien años en hallarlo. {p}.'], saludoVenta: ['Eso cabe perfecto en mi hongo. {p}.', 'Te doy {p}, y ya no te escondo las llaves.'], saludoEmpeno: ['Escóndemelo tú, que yo luego no me acuerdo dónde. ¿{p}?'], escampa: ['Me fui a brincar charcos y se me olvidó el coraje. {p}.'] },
    ajolote: { saludoCompra: ['Estaba en el fondo, junto a mi cama. {p}.', 'Se le cayó a un turista por andar tomándome fotos. {p}.'], saludoVenta: ['¿Eso flota? No importa, yo buceo. {p}.', '{p}. Es lo que junté en cuatrocientos años.'], saludoEmpeno: ['En mi casa todo se moja. ¿Me lo guardas por {p}?'], escampa: ['Salí, nadé tantito y se me pasó. {p}.'] },
    ajolota: { saludoCompra: ['Se lo cambié a una garza por dos charales. {p}.', 'Salió entre los rábanos, mire. {p}.'], saludoVenta: ['Eso se vería precioso en la chinampa. {p}.', 'Le doy {p} y un manojo de verdolagas.'], saludoEmpeno: ['Se me metió el agua y hay que subir el piso. ¿{p}?'], escampa: ['Ya iba en la canoa y se me olvidó por qué iba enojada. {p}.'] },
    colibri: { saludoCompra: ['Lo cargué yo solito, con este pico. {p}.', 'Es botín de guerra. De una guerra chiquita. {p}.'], saludoVenta: ['Pesa más que yo, pero lo quiero. {p}.', 'Traigo {p} bajo el ala.'], saludoEmpeno: ['Quiero volar ligero unos días. ¿{p}?'], nube: ['Se me mojaron las alas: ya peso cuatro gramos. {p}.'] },
    colibria: { saludoCompra: ['Decomisado. ¿A quién? Al viento. {p}.', 'Esto ya salió en tres desfiles. {p}.'], saludoVenta: ['Eso le falta a mi escudo. {p}.', '{p}, y es una orden.'], saludoEmpeno: ['Es para el rancho de la tropa: pura agua con azúcar, pero cara. ¿{p}?'], nube: ['Se me va a oxidar el escudo. {p}, y no se hable más.'] },
    buzo: { escampa: ['Está lloviendo de arriba para abajo. Yo solo sé al revés. {p}.'] },
  };
  /** ¿Tiene grabado un «sí» aparte de su frase, como «Mmm… ándele pues»? */
  const asiente = id => { const V = globalThis.VOCES; return V?.dice?.[V.de[id]]?.que === 'si'; };
  /** Lo que dice alguien. Si tiene una frase propia para ese momento, a veces usa esa. */
  function frase(k, o = {}) {
    const p = o.de && GE.P[o.de], pon = t => t.replace('{p}', o.p ?? '').replace('{o}', o.o ?? '');
    if (o.de === 'mimo') return MIMO[k] ? pon(azar(MIMO[k])) : '';
    if (k === 'escampa' && M.estoy('sol')) k = 'nube';
    if (p) {
      if (k === 'trato' && p.t && queda(o.de, 't', o.modo) && (Math.random() < 0.9 || !asiente(o.de))) return p.t;
      if (k === 'seva' && p.e && queda(o.de, 'e', o.modo) && Math.random() < 0.9) return p.e;
      const suyas = PROPIAS[o.de]?.[k]?.filter(t => !RECIENTES.includes(t));
      if (suyas?.length && (k === 'escampa' || k === 'nube' || Math.random() < 0.75)) { const t = azar(suyas); RECIENTES.push(t); if (RECIENTES.length > 30) RECIENTES.shift(); return pon(t); }
    }
    const l = F[k].map(t => typeof t === 'string' ? [t, t] : t).filter(([t]) => SOLO_SI.every(([r, va]) => !r.test(t) || va(o))), frescas = l.filter(([t]) => !RECIENTES.includes(t));
    const t = azar(frescas.length ? frescas : l.length > 1 ? l.filter(([t]) => t !== RECIENTES.at(-1)) : l); RECIENTES.push(t[0]); if (RECIENTES.length > 30) RECIENTES.shift();
    return pon(M.aqui(t[TUTEA.has(o.de) ? 1 : 0]));
  }
  const RECIENTES = [];   // lo último que se ha dicho en el mostrador, para no oírlo dos veces seguidas

  /** Lo que se le oye a alguien al regatear: { c: grabación, t: lo que dice }. Sin t nada más lo piensa: «Mmm…».
      cuando: lejos (tu oferta está lejos), cerca, no (lo ofendiste), ultima o si (acepta). dichas: lo que ya se le oyó en este trato.
      Nada se repite hasta que se le acaba, y «ya casi» solo lo dice cuando de veras ya casi. */
  function dicho(de, cuando, dichas = []) {
    const p = GE.P[de], V = globalThis.VOCES, boca = V?.de[de], g = V?.dice?.[boca]; if (!p?.dichos) return null;
    const suya = (i, k = 3) => ({ c: `${de}-r${i}`, t: p.dichos[i - 1], k }), comun = s => g ? [{ c: `g-${boca}-${s}`, t: g[s], k: 1 }] : [], mmm = g ? [1, 2, 3].map(i => ({ c: `g-${boca}-m${i}`, t: '', k: 1 })) : [];
    const l = cuando === 'si' ? g?.que === 'si' ? comun('mm') : []
      : cuando === 'cerca' ? [suya(3, 9), suya(1), suya(2), ...(g?.que === 'si' ? [] : comun('mm')), ...mmm]
      : cuando === 'lejos' ? [suya(1), suya(2), ...(g?.que === 'duda' ? comun('mm') : []), ...mmm]
      : [suya(4, 5), ...comun('no'), ...(cuando === 'ultima' ? mmm : [])];
    if (!l.length) return null;
    // Empieza con algo suyo, no murmura dos veces seguidas si aún tiene qué decir ni suelta tres frases sin pensarle. Cuando ya dijo todo, vuelve a lo que dijo hace más rato.
    const murmura = c => /-m[m\d]$/.test(c), ult = dichas.at(-1), seguidas = dichas.length - 1 - dichas.findLastIndex(murmura);
    const nuevas = l.filter(x => !dichas.includes(x.c)), habla = nuevas.filter(x => !murmura(x.c)), piensa = nuevas.filter(x => murmura(x.c)), otras = l.filter(x => x.c !== ult);
    const libres = !nuevas.length ? otras.length ? [otras.reduce((a, x) => dichas.lastIndexOf(x.c) < dichas.lastIndexOf(a.c) ? x : a)] : l
      : !habla.length ? piensa : !piensa.length || !ult || murmura(ult) || cuando === 'ultima' ? habla : seguidas > 1 ? piensa : nuevas;
    let z = Math.random() * libres.reduce((s, x) => s + x.k, 0); const { c, t } = libres.find(x => (z -= x.k) < 0) || libres[0]; dichas.push(c); return { c, t };
  }
  /** El saludo propio de cada quien, para la primera vez y de vez en cuando. */
  const saludo = (id, primera, modo) => { const p = GE.P[id]; return p?.s && queda(id, 's', modo) && (primera || Math.random() < 0.6) ? p.s + ' ' : ''; };

  return { E, TESTIGOS, cara, cabe, trama, proximo, preparar, despedir, tutea: de => TUTEA.has(de), frase, dicho, saludo, LAMINAS, FINALES, PAGINAS, amanece, metas, puedeBajar, bajar, cartas, argumentar, empenarNombre, cerrarTrato, renglon, salidas, salir, epilogo };
})();
