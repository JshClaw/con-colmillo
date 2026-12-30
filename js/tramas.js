/* Con Colmillo: las tramas. Aquella noche, las siete boletas y la gente que las firmó.
   Cada visita se arma igual que en historia.js: cara, texto y opciones. Las que traen «si» salen solas cuando les toca; las demás las llama otra. */
globalThis.TRAMAS = u => {
  const { M, D, GE, E, S, $, paga, cobra, escala, flag, f, gente, minus, regalo, mejor } = u, B = globalThis.BARRIO;
  const b = () => S().bar, bol = B.boleta, p = B.pista, sabe = B.sabe, abre = B.abre, hay = B.hay;
  const visto = id => !!S().enc.vistos[id], hace = id => visto(id) ? S().dia - S().enc.vistos[id] : -1;
  const luego = (id, dias) => M.programar(id, dias), rel = d => { const r = b().riv; r.rel = M.limitar(r.rel + d, -10, 10); };
  const calle = d => { const r = b().riv; r.calle = M.limitar(r.calle + d, 0, 100); };
  const barata = () => M.libres().filter(i => !i.magia && !(i.falso && i.falsoSabido)).sort((x, y) => M.valorAparente(x) - M.valorAparente(y))[0];
  const puede = c => ({ si: S().efectivo >= c, no: 'No te alcanza' });
  const suelta = (...ids) => ids.forEach(p);
  const gana = pr => M.prob(Math.min(0.92, pr));

  const N = {
    /* ===== la lata de galletas: aquí empieza todo ===== */
    caja: {
      cara: 'abuela', trama: true, si: s => s.dia >= 4,
      texto: () => 'Mijo, tu gato tiró esta lata de la repisa. Tres veces. No trae galletas: trae siete boletas de empeño, con la letra de tu abuelo. Y el gato no le quita la mirada de encima.',
      ops: () => [
        { t: 'Leerlas en voz alta', a: () => { abre('boletas'); return '«Una suerte, en buen estado.» «Una boda, sin usar.» «Un baile, el último.» Una viene en blanco y otra huele a atún. Ninguna dice por qué. Doña Chelo se sienta, y ella nunca se sienta.'; } },
        { t: '¿Quién empeña una boda?', a: () => { abre('boletas'); return '«Alguien que la debía», contesta, muy rápido. Revuelve las siete y se detiene en la que dice «un baile». «Qué raro. Esta letra tembló.»'; } },
        { t: 'Buscar las galletas', a: () => { abre('boletas'); return 'No hay. Nunca hay. Es la ley de las latas de galletas. Pero abajo del papel encerado tu abuelo escribió: «Devolver a sus dueños. Perdón por la tardanza».'; } },
      ],
    },

    /* ===== aquella noche: cada quien trae su versión ===== */
    beto1: {
      cara: 'abuelo', trama: true, si: s => s.dia >= 6 && visto('caja'),
      texto: () => '¿Tu abuelo? Perdió el barrio en el dominó, contra Nicanor. Yo estaba ahí. Bueno, estaba enfrente. Bueno, me lo contó Nicanor.',
      ops: () => [
        { t: '¿Y usted qué hizo esa noche?', a: () => { suelta('domino', 'hueco'); return 'Abre la boca y se queda así. «Fíjate que… nada. No me acuerdo ni de qué cené. Y yo me acuerdo de todas mis cenas.» Preguntas en la cuadra: nadie se acuerda.'; } },
        { t: 'Jugarle una mano de dominó', a: () => { suelta('domino', 'hueco'); M.cambiarRep(1); return 'Te ahorca la mula de seises sin dejar de platicar. Al final se rasca la cabeza: «Qué raro. De esa noche no me acuerdo ni de haber cenado. Y no soy el único».'; } },
      ],
    },
    tuper1: {
      cara: 'vecina', trama: true, si: s => s.dia >= 8 && visto('beto1'),
      texto: () => 'No vengo a chismear. Pero su abuelo vendió el barrio para irse a Acapulco con una trapecista. ¿Que nunca fue a Acapulco? Es que la trapecista se cayó.',
      ops: () => [
        { t: '¿Quién se lo contó?', a: () => { p('acapulco'); return '«Pues alguien, que lo oyó de alguien.» Cuenta con los dedos para atrás y la cadena termina en ella misma. Se queda calladita, que en ella es síntoma.'; } },
        { t: 'Contarle un chisme mejor', a: () => { p('acapulco'); gente(1, 3); return 'Le dices que fueron dos trapecistas. Para el mediodía ya son cinco y un elefante. Tres días llega gente a preguntar por el elefante.'; } },
        { t: 'Defender a tu abuelo', a: () => { p('acapulco'); M.cambiarRep(2); return 'Te escucha completito, cosa rara. «Su abuelo me fio la leche tres años», admite. «A un hombre así no se le caen las trapecistas.»'; } },
      ],
    },
    velador1: {
      cara: 'velador', trama: true, si: s => s.tienda >= 2 && visto('caja') && s.dia > s.diaMudanza + 1,
      texto: () => 'Yo cuidaba la bodega de Don Nicanor. Una noche me mandó a mi casa temprano y con sueldo. Con sueldo, joven. Ahí supe que algo andaba muy mal.',
      ops: () => [
        { t: '¿Qué guardaban ahí?', a: () => { p('polvora'); return '«Cajas. Olían a pólvora o a lentejas; yo distingo poco.» Bosteza hasta enseñar el desayuno. «Al otro día la bodega amaneció vacía. Y el patrón, viejo.»'; } },
        { t: 'Invitarle un café para que no se duerma', a: () => { p('polvora'); return 'Se lo toma dormido. Entre ronquidos dice: «Huele a pólvora, patrón. No prendan nada». Despierta fresquísimo y te da las gracias por la siesta.'; } },
      ],
    },
    barraza1: {
      cara: 'policia', trama: true, si: s => s.tienda >= 2 && s.dia >= 24 && visto('velador1') && hace('velador1') >= 3,
      texto: () => 'Encontré el expediente de aquella noche. Es una sola hoja. Dice «Sin novedad». La firmé yo. Y no me acuerdo de haberla firmado. Eso no me gusta nada.',
      ops: () => [
        { t: '¿No le dio curiosidad?', a: () => { p('novedad'); return '«Un policía curioso no llega a comandante.» Guarda la hoja y la vuelve a sacar. «Tiene una mancha de café. Yo no tomo café desde esa noche. No sé por qué.»'; } },
        { t: 'Invitarle un café', a: () => { p('novedad'); M.cambiarRep(2); return '«No tomo.» Pero lo huele, se le mojan los ojos y le echa la culpa al polvo. «Había velas», dice de pronto. «En todas las ventanas.» Y no dice más.'; } },
      ],
    },
    foto: {
      cara: 'arqueologa', trama: true, si: s => s.tienda >= 3 && s.fragmentos.length >= 2 && s.dia > s.diaMudanza + 1,
      texto: () => 'En el cine viejo, adentro de un proyector, había una foto de aquella noche. Tres hombres, una mesa y un gato con una pluma en la mano. En la pata. Tú me entiendes.',
      ops: () => [
        { t: 'Buscar a tu abuelo', a: () => { p('foto'); return 'Ahí está, despeinado y contento. A su lado, un señor huesudo con penacho. Y en la orilla, saliéndose del cuadro, un joven de traje con una cajetilla en la mano.'; } },
        { t: 'Buscar al gato', a: () => { p('foto'); return 'Trae lentes y está firmando algo. Mira feo a un joven de traje que se sale del cuadro con una cajetilla en la mano. Volteas: tu gato mira feo la misma esquina de la foto.'; } },
      ],
    },
    catalina1: {
      cara: 'catrina', trama: true, si: s => s.tienda >= 4 && visto('caja') && s.dia > s.diaMudanza + 1,
      texto: () => 'Esa noche vine en la comitiva. Me tocó afuera, cuidando la fila. Porque había fila, corazón: trescientos cuarenta y siete, en pijama. Nunca había visto tanta gente formada antes de tiempo.',
      ops: () => [
        { t: '¿Formada para qué?', a: () => { p('fila'); return '«Para lo que siempre es conmigo.» Te acomoda el cuello, con cariño. En la calle, Doña Petra regaña a un señor. «Y mírala. Todavía no le toca.»'; } },
        { t: '¿Y quién era el último?', a: () => { p('fila'); return '«Uno muy chiquito. Ni caminaba: lo traían cargando.» Te mira un ratito de más. «Qué ojos tan iguales», dice, y se le olvida a qué venía.'; } },
      ],
    },

    /* ===== primera boleta: la suerte de Tía Fortuna. Volados y lotería ===== */
    fortuna1: {
      cara: 'fortuna', trama: true, si: s => s.dia >= 7 && visto('caja'),
      texto: () => 'Hace cuarenta años que no me saco ni un reintegro. Compro cachitos, rifas, huevos de doble yema… y nada. Y antes yo era tremenda. ¿Sabe echar volados, joven?',
      ops: () => [
        { t: 'Que me enseñe', a: () => { abre('volado'); bol('suerte', 1); return '«Cuando ya casi hay trato y nadie afloja, aviente la moneda. El que pierde, paga sin hacer caras.» Ya puedes echar volados en pleno regateo. A ella le salen siete soles seguidos, y pidió águila.'; } },
        { t: 'Enseñarle la boleta de la suerte', a: () => { abre('volado'); bol('suerte', 1); return '«Esa rúbrica es mía. ¿Y yo cuándo firmé esto?» Se echa un volado para pensar y lo pierde. De pilón te enseña el truco: ya puedes echar volados en pleno regateo.'; } },
      ],
    },
    loteria1: {
      cara: 'sonidero', trama: true, urge: true, si: s => s.dia >= 9 && M.diaSemana() === 3,
      texto: () => '¡Hoy jueves hay lotería en la plaza, señoras y señores! ¡Con frijolitos y con trampa moderada! ¡Un saludo para la que nunca gana y nunca falta: Tía Fortuna!',
      ops: () => [
        { t: 'Apartar una silla', a: () => { abre('loteria'); return 'Te aparta la que cojea. «¡Es la de la suerte!», grita, y se le va la señal. Hoy, al cerrar, te esperan en la plaza. Y así todos los jueves.'; } },
        { t: 'Preguntarle qué tan moderada', a: () => { abre('loteria'); return '«¡Dice el joven que si hacemos trampa!» Lo repite once veces, con eco. Ya es compromiso: hoy, al cerrar, hay lotería. Y así todos los jueves.'; } },
      ],
    },
    fortuna2: {
      cara: 'fortuna', trama: true, si: s => s.dia >= 20 && visto('fortuna1') && (b().lot.n >= 1 || b().vol.n >= 3 || s.dia >= 34),
      texto: () => 'Ayer grité «¡Buenas!» y la tabla era de la señora de junto. Mi suerte la trae puesta alguien más, joven. Se le ha de notar: todo le sale. ¿A quién le sale todo por aquí?',
      ops: () => sospechosos(),
    },
    fortuna2b: { cara: 'fortuna', texto: () => 'Sigo sin atinarle ni a la temperatura. Piénsele bien: ¿quién anda por ahí con una suerte que no se merece?', ops: () => sospechosos() },
    luzsuerte: {
      cara: 'luzbel', dios: '#ff2a2a', trama2: true,
      texto: () => S().enc.f.perdio_luzbel || S().enc.f.luzVolado || b().lot.reto === 'luzbel' ? '¿Otra vez ustedes? Me estoy encariñando con esta suerte: ayer encontré estacionamiento. En el centro. ¿Seguimos jugando?' : '¿La suerte de la señora? La compré legalmente, en un remate. Traigo nota. …Bueno, traigo servilleta. Si la quieren, me la juegan. Yo no regalo ni el saludo.',
      ops: () => { const c = escala(0.6), m = S().inv.filter(i => i.magia && !i.trabajo).sort((x, y) => x.vf - y.vf)[0]; return [
        ...(hay('loteria') ? [{ t: 'Jugársela el jueves, en la lotería', a: () => { Object.assign(b().lot, { reto: 'luzbel', desde: S().dia }); return '«¿Tú, contra mí? Qué tierno.» Se truena los dedos, que son más de los normales. El jueves se sienta en tu mesa, con frijoles propios. Si le ganas, la suerte vuelve.'; } }] : []),
        { t: `Jugársela al mejor de tres volados (${$(c)})`, ...puede(c), a: () => { let g = 0; for (let i = 0; i < 3; i++) if (M.prob(B.pVolado())) g++; if (g >= 2) { b().lot.reto = ''; bol('suerte', 2); luego('fortuna3', 1); return 'Águila. Sol. Se hace un silencio de iglesia. ¡Águila! Luzbel mide la moneda, la muerde y se quema la lengua. Te entrega una cajita de cerillos: adentro algo da vueltas y se ríe bajito.'; } paga(c); flag('luzVolado'); luego('luzsuerte', 6); return `Pierdes dos de tres, y ${$(c)}. «Es que tengo muchísima suerte», dice, con la suerte de otra. Volverá en unos días, a presumir.`; } },
        ...(m ? [{ t: `Cambiársela por ${minus(M.nombreObjeto(m))}`, a: () => { b().lot.reto = ''; M.quitar(m.id); bol('suerte', 2); luego('fortuna3', 1); return 'Se le van los ojos, y uno se le va de veras. «Hecho.» Te avienta una cajita de cerillos: adentro algo da vueltas y se ríe bajito.'; } }] : []),
        ...(!hay('loteria') && !m && S().efectivo < c ? [{ t: 'Enseñarle la caja vacía', a: () => { luego('luzsuerte', 4); return 'La voltea, la sacude y sale una polilla. «Sin apuesta no hay juego», dice, y hasta parece que le da pena. «Vuelvo en unos días. Junte aunque sea para los frijoles.»'; } }] : []),
      ]; },
    },
    luzpierde: {
      cara: 'luzbel', dios: '#ff2a2a',
      texto: () => 'Perdí. Yo. En la lotería. Con frijoles de la tienda. No se lo cuentes a nadie de allá abajo, te lo suplico. Ten: está como nueva, casi no la usé.',
      ops: () => [
        { t: 'Recibir la suerte', a: () => { bol('suerte', 2); luego('fortuna3', 1); return 'Viene en una cajita de cerillos. Adentro algo da vueltas y se ríe bajito. Al salir, a Luzbel se le atora la cola en la puerta. Dos veces.'; } },
        { t: 'Prometerle que no dirás nada', a: () => { bol('suerte', 2); luego('fortuna3', 1); gente(2, 3); return 'Te entrega una cajita de cerillos que se ríe bajito. Tú no dices nada. Doña Tuper, que estaba atrás de la cortina, no prometió lo mismo.'; } },
      ],
    },
    fortuna3: {
      cara: 'fortuna',
      texto: () => 'Me rasca la mano izquierda. No, espérese: ¡la derecha! Usted trae algo mío, joven. Lo oigo moverse. Dígame que no es un ratón.',
      ops: () => [
        { t: 'Devolverle su suerte', a: () => { bol('suerte', 3); flag('suerteDevuelta'); return 'Abre la cajita, estornuda y se le cae de la manga un cachito premiado de hace cuarenta años. Se ríe como de veinte. «Los jueves se la presto.» La boleta se dobla sola y se va volando, hecha paloma.'; } },
        { t: 'Decirle que es un ratón', a: () => { flag('suerteAjena'); luego('fortuna4', 16); return 'Te la guardas. Ese día todo te sale: el cambio exacto, el semáforo en verde, la última concha. Afuera, la tía pisa un charco. Luego otro. (Tienes 3 puntos más de suerte.)'; } },
      ],
    },
    fortuna4: {
      cara: 'fortuna',
      texto: () => 'Soñé que mi suerte la traía usted, en la bolsa de la camisa. Qué sueño tan feo, ¿verdad? Me desperté apenada con usted. Le traje un pan. Se me cayó, pero se lo traje.',
      ops: () => [
        { t: 'Sacarla de la bolsa y pedirle perdón', a: () => { bol('suerte', 3); flag('suerteAjena', false); flag('suerteDevuelta'); return 'No te regaña, que es peor. Abre la cajita, le brilla la cara y te da la mitad del pan. «Los jueves se la presto», dice. La boleta se va volando, hecha paloma.'; } },
        { t: 'Comerte el pan y no decir nada', a: () => { bol('suerte', -1); M.cambiarRep(-6); return 'Sabe a pan y a tierra. La tía se va cojeando: se le rompió un tacón. La boleta se pone gris. Hay cosas que, si no se devuelven a tiempo, ya no se devuelven.'; } },
      ],
    },

    /* ===== segunda boleta: la boda de Miss Regla y Don Segundo. Encargos ===== */
    regla1: {
      cara: 'maestra', trama: true, si: s => visto('caja') && s.dia >= 13 && (b().enc.ok >= 1 || s.dia >= 28),
      texto: () => 'En mi cajón de confiscados, entre resorteras y chicles, apareció una argolla de novia. Es de mi talla. Yo no me he casado. Explíquemelo. Con sujeto, verbo y predicado.',
      ops: () => [
        { t: 'Enseñarle la boleta de la boda', a: () => { bol('boda', 1); luego('segundo1', 3); return '«Una boda, sin usar.» La lee dos veces y le corrige una coma. Luego se sienta, chueca. Nunca la habías visto sentarse chueca.'; } },
        { t: 'Preguntarle por el novio', a: () => { bol('boda', 1); luego('segundo1', 3); return '«No sé quién es. Sé que llegó tarde. Eso sí lo siento, aquí.» Se señala el reloj. Cuando ve la boleta de la boda, reconoce su propia letra, de cuando todavía hacía corazones en las íes.'; } },
      ],
    },
    segundo1: {
      cara: 'relojero', trama2: true,
      texto: () => 'Llevo cuarenta años con una alarma puesta a las dos de la mañana. Suena, me levanto, me pongo corbata… y no sé a dónde voy. ¿A usted no le ha pasado?',
      ops: () => [
        { t: 'Decirle que a su boda', a: () => { luego('dulce1', 2); return 'Se le paran los cuatro relojes al mismo tiempo. Sale sin sombrero rumbo a la escuela. Miss Regla lo ve llegar, mira la hora y le dice: «Cuarenta años tarde. ¿Trae justificante?».'; } },
        { t: 'Mandarlo a la escuela con un recado', a: () => { luego('dulce1', 2); return 'Miss Regla le encuentra dos faltas al recado, y ninguna a él. «Llega usted cuarenta años tarde», le dice. «¿Trae justificante?» Los de 3.º B no respiran.'; } },
      ],
    },
    dulce1: {
      cara: 'novia', trama2: true,
      texto: () => '¡Ya supe! Esta boda la armo yo. Tengo experiencia en todo, menos en el final. Necesito tres cosas bonitas: algo de música, una joya y algo de arte para la mesa de los novios.',
      ops: () => { const pide = () => { abre('encargos'); ['musica', 'joyas', 'arte'].forEach(cat => B.activos().push({ id: S().sig++, cara: 'novia', cat, rar: 1, k: 1.25, tope: M.redondear(M.media() * 3), vence: 0, esp: 'boda', mot: 'Es para la boda de Miss Regla y Don Segundo', gracias: 'Una cosa menos para la boda.' })); }; return [
        { t: 'Apuntar los tres encargos', a: () => { pide(); return '«Sin prisa», dice. Luego se corrige: «Con tantita prisa. Llevan cuarenta años». Ya están en tu libreta de encargos.'; } },
        { t: 'Preguntarle si ella está bien', a: () => { pide(); M.cambiarRep(1); return '«Estoy vestida, que ya es algo.» Se seca un ojo sin correrse el rímel: técnica de años. «Si no es la mía, que sea la mejor.» Te deja tres encargos en la libreta.'; } },
      ]; },
    },
    boda: {
      cara: 'cura', trama2: true, lugar: 'plaza',
      texto: () => 'Hijo, ya hay novios, hay flores y está la Generala de dama de honor. Falta dónde: en la parroquia llueve más adentro que afuera. ¿Presta su local?',
      ops: () => { const c = escala(0.7); return [
        { t: `En mi local, y yo invito (${$(c)})`, ...puede(c), a: () => { paga(c); bol('boda', 3); flag('bodaAqui'); M.cambiarRep(12); gente(3, 4); return 'A las dos en punto, Don Segundo dice que sí. Miss Regla le pone diez, con estrellita. Dulce cacha el ramo, lo piensa y lo vuelve a aventar. La boleta se dobla sola y se va volando, hecha paloma.'; } },
        { t: 'En plena calle, con todo y sonidero', si: !b().riv.desde || b().riv.calle >= 40, no: 'Renata no presta su mitad de la calle', a: () => { bol('boda', 3); rel(2); M.cambiarRep(8); gente(2, 3); return 'Renata presta cuarenta sillas «que me sobraron». Don Segundo llega a la una y espera. Esta vez le toca a él. A las dos en punto dicen que sí, y la boleta se va volando, hecha paloma.'; } },
        { t: 'Que los novios escojan', a: () => { bol('boda', 3); M.cambiarRep(5); return 'Escogen el salón de 3.º B, en las bancas chiquitas. Don Segundo firma, Miss Regla le corrige la firma y luego lo besa. La boleta se va volando por la ventana, hecha paloma.'; } },
      ]; },
    },

    /* ===== tercera boleta: la firma del Maestro Pinceles. Decorar ===== */
    pinceles1: {
      cara: 'pinceles', trama: true, si: s => visto('caja') && s.dia >= 10,
      texto: () => 'Rótulos, bardas y corazones partidos. Yo le pinto todo: tacos, llantas, vírgenes. Nada más no me pida que firme. Llego a la esquinita y la mano se me va a comer.',
      ops: () => { const c = M.redondear(B.costoDeco('letrero', 'fiesta') * 0.5); return [
        { t: `Encargarle un letrero (${$(c)})`, ...puede(c), a: () => { paga(c); abre('decorar'); bol('firma', 1); b().deco.tengo.push('fiesta-letrero'); b().deco.usa.letrero = 'fiesta'; return 'Te lo pinta de un solo trazo, con sombra rosa. En la esquina deja un huequito. «Ahí iría quién lo hizo», dice, y se lo queda viendo. También te deja su catálogo: ya puedes decorar tu local.'; } },
        { t: '¿Cómo que no puede firmar?', a: () => { abre('decorar'); bol('firma', 1); return '«Cuarenta años. Ni los cheques. En el banco me conocen por la cara.» Limpia el pincel en la única parte limpia del overol. Te deja su catálogo: ya puedes decorar tu local.'; } },
      ]; },
    },
    pinceles2: {
      cara: 'pinceles', trama: true, si: s => hace('pinceles1') >= 6 && (b().deco.tengo.length >= 1 || s.dia >= 20),
      texto: () => 'Oiga, esa tabla con la que atora la puerta es cedro del bueno. Y trae pintura encima de la pintura. ¿Le rascamos tantito? Yo pongo la lija y usted el refresco.',
      ops: () => [
        { t: 'Rascarle', a: () => 'Abajo de «COLMILLO» sale otra letra: una Y. «COLMILLO Y…» Lo demás es pura costra. «Esto no lo hizo el tiempo, jefe. Esto lo taparon a propósito.» Promete volver con una lija más fina.' },
        { t: 'Preguntarle quién la pintó', a: () => 'Huele la tabla. «La primera mano es mía: reconozco mi propia flojera en la ele.» Raspa tantito y sale: «COLMILLO Y…» Lo demás está tapado a propósito. Promete volver con una lija más fina.' },
      ],
    },
    pinceles3: {
      cara: 'pinceles', trama: true, si: s => hace('pinceles2') >= 6 && (s.tienda >= 1 || s.dia >= 28),
      texto: () => 'Traje lija de la buena y café. Esa tabla no me ha dejado dormir. ¿Sigue atorando la puerta con ella? Pues hoy la puerta se cierra sola.',
      ops: () => [
        { t: 'Lijar hasta que salga', a: () => { p('socio'); return '«COLMILLO Y GARRA. EMPEÑOS.» Eran socios, y a Don Nicanor se le olvidó mencionarlo. El Maestro sopla el polvo: «Mi mamá me gritaba “¡Serafín!” cuando traía así las manos».'; } },
        ...(b().riv.desde ? [{ t: 'Llamar a Renata para que vea', a: () => { p('socio'); rel(2); flag('renataTabla'); return 'Renata lee «COLMILLO Y GARRA» tres veces, sin cobrar la visita. «Me dijo que el tuyo le robó el local», murmura. El Maestro rompe el hielo: «A mí mi mamá me gritaba “¡Serafín!”».'; } }] : []),
      ],
    },
    pinceles4: {
      cara: 'pinceles', trama: true, si: s => hace('pinceles3') >= 6 && s.tienda >= 2,
      texto: () => 'Es la última capa, y no es rótulo: es de puño y letra. «Aquí pusimos todos.» Abajo hay firmas. La tercera trae mi erre… pero yo no me acuerdo cómo me llamo de a de veras.',
      ops: () => nombres(),
    },
    pinceles4b: { cara: 'pinceles', texto: () => 'Vengo a ver si ya se acordó usted de mí. Yo todavía no. Ayer me presenté en la tortillería y tuve que decir «soy yo».', ops: () => nombres() },

    /* ===== cuarta boleta: el último baile de Doña Chelo. Cada fecha del año avanza un paso ===== */
    baile0: {
      cara: 'anselmo', trama2: true,
      texto: () => 'Oye, Rigoberto: ¿quién es esa señora tan guapa? La del rebozo, la que viene diario y te regaña. ¿Es viuda? No le digas que pregunté. …Bueno, sí dile.',
      ops: () => [
        { t: 'Abuelo, es su esposa', a: () => { bol('baile', 1); b().paso = 1; return 'Se ríe. Luego deja de reírse. «No, mijo. De una mujer así me acordaría.» Se mira las manos, que ya son más aire que mano.'; } },
        { t: 'Se llama Chelo', a: () => { bol('baile', 1); b().paso = 1; return '«Chelo.» Lo dice tres veces, como quien prueba una llave en una puerta. No abre. Pero algo truena adentro. «Qué bonito suena, ¿no?»'; } },
      ],
    },
    baile1: {
      cara: 'abuela', trama2: true,
      texto: () => 'Hoy todo mundo sale a festejar y a bailar. Yo ya no bailo, mijo. No es la rodilla: es que una noche se me olvidó cómo. Los pies se me quedaron… como prestados.',
      ops: () => [
        { t: 'Enseñarle la boleta del baile', a: () => { b().paso = 2; return '«Un baile, el último.» Se tapa la boca. «Esa letra temblada es la mía.» Se guarda la boleta junto al pecho y, un ratito después, te la devuelve tibia.'; } },
        { t: 'Sacarla a bailar ahí mismo', a: () => { b().paso = 2; M.cambiarRep(2); return 'Da dos pasos y se frena, como si alguien hubiera apagado el radio. «¿Ves?» Te pellizca el cachete. «Gracias por el pisotón, mijo. Digo, por la intención.»'; } },
      ],
    },
    baile2: {
      cara: 'anselmo', trama2: true,
      texto: () => 'Ahí viene otra vez. ¡Que no me vea! Ah, no, pues claro que no me ve: estoy muerto. Ayúdame, Rodolfo. Dile algo de mi parte. Bonito, ¿eh? Que no se oiga a panteón.',
      ops: () => [
        { t: '«Quién fuera café, para quitarle el sueño»', a: () => { b().paso = 3; flag('piropo', 2); return 'Doña Chelo se pone colorada hasta las arracadas. «Así me decía tu…» Voltea a los lados. «¿Quién te enseñó eso?» Tu abuelo da una marometa en el aire.'; } },
        { t: '«Si la belleza pagara renta, usted debería tres meses»', a: () => { b().paso = 3; flag('piropo', 1); return 'Se ríe tapándose la cara. «Qué tonto.» Pero se acomoda el chongo y se va por la banqueta de enfrente, para que la vean más rato.'; } },
        { t: '«Se le cayó el papel que la envolvía, bombón»', a: () => { b().paso = 3; flag('piropo', 1); return 'Te cae un chanclazo de cariño. Tu abuelo se dobla de risa: «¡Ese se lo dije yo, la primera vez!». Y se queda pensando cuándo fue la primera vez.'; } },
      ],
    },
    baile3: {
      cara: 'abuela', trama2: true, lugar: 'plaza',
      texto: () => 'Mira nada más la plaza, mijo. Hasta Don Beto anda bailando, y eso que no trae la cadera. …¿Oyes? Esa canción yo la conozco. ¿Por qué la conozco?',
      ops: () => { const c = escala(0.12), fin = () => { b().paso = 4; bol('baile', 3); M.cambiarRep(5); }; return [
        { t: 'Prestarle tus manos al abuelo', a: () => { fin(); return 'Bailas tú, pero los pasos los pone él. A media canción, Doña Chelo cierra los ojos y dice bajito: «Llegas tarde, Anselmo». La boleta se dobla sola y se va volando, hecha paloma.'; } },
        { t: `Pagar para que la toquen otra vez (${$(c)})`, ...puede(c), a: () => { paga(c); fin(); return 'Don Cilindro la toca desafinada, pero completita. A la segunda vuelta, los pies de Doña Chelo se acuerdan solos. Baila abrazada de alguien que no se ve. La boleta se va volando, hecha paloma.'; } },
      ]; },
    },

    /* ===== quinta boleta: la voz del Licenciado ===== */
    voz1: {
      cara: 'abuela', trama: true, si: s => visto('caja') && s.dia >= 18,
      texto: () => 'Mijo, Factura, mi perico, anda rarísimo. Anoche recitó un contrato completo, dormido, con voz de señor. Con voz de señor gordo. Escúchalo tú, que a mí ya me dio frío.',
      ops: () => [
        { t: 'Preguntarle a Factura', a: () => { bol('voz', 1); return '«¡Comparecen ante mí! ¡Cláusula nueve, cláusula nueve!», grita el perico. Tu gato tira una pluma, un vaso y la compostura. Nunca lo habías visto temblar.'; } },
        { t: 'Fijarte en el gato', a: () => { bol('voz', 1); return 'Factura dice: «¡Doy fe!». El Licenciado abre el hocico al mismo tiempo y le sale «miau». Se le ve clarito que no quería decir miau.'; } },
      ],
    },
    voz2: {
      cara: 'licenciado', trama: true, si: s => hace('pagare') >= 4 && bol('voz') >= 1,
      texto: () => 'Al pagaré de su abuelo le falta la hoja tres. Trae mordidas. Chiquitas. Y el notario que dio fe desapareció esa misma noche: Lic. Fulgencio Bigotes, Notaría Trece.',
      ops: () => [
        { t: 'Voltear a ver al gato', a: () => { p('hoja'); return 'El gato se lame una pata con muchísimo interés. Timbres abre el expediente: en la foto, el notario trae traje gris, lentes y bigotes. Muchos bigotes.'; } },
        { t: '¿Qué decía la hoja tres?', a: () => { p('hoja'); return '«La cláusula nueve. La única que le convenía al deudor.» Suspira, sella el suspiro y mira al gato. «¿Su mascota siempre trae corbata?»'; } },
      ],
    },
    voz3: {
      cara: 'abuela', trama: true, si: s => hace('voz2') >= 4 && s.tienda >= 3,
      texto: () => '¿Me estás diciendo que mi perico trae la voz de tu gato? Mira, mijo: cosas más raras he visto, y casi todas en esta calle. Pero Factura no suelta nada gratis. Es negociante.',
      ops: () => perico(),
    },
    voz3b: { cara: 'abuela', texto: () => 'Factura dice que ya lo pensó. Dice que «muy caro, muy caro». Yo que tú le llegaba con otra cosa.', ops: () => perico() },
    gato1: {
      cara: 'gato', dios: '#ffcf6a', trama2: true, voz: 'z-gato',
      texto: () => 'Buenas noches. No se espante: soy licenciado. Fulgencio Bigotes, Notaría Trece. Llevo cuarenta años queriendo decirle a alguien que esas croquetas están rancias.',
      ops: () => [
        { t: '¿Usted se comió la hoja tres?', a: () => { bol('voz', 3); luego('gato2', 4); return '«Se la salvé, joven: Nicanor la quería quemar. La tengo… archivada.» Se toca la panza con mucha dignidad. «Deme unos días. Estas cosas no se apresuran.» La boleta de la voz se va volando, hecha paloma.'; } },
        { t: '¿Qué pasó aquella noche?', a: () => { bol('voz', 3); luego('gato2', 4); return '«Cobré mis honorarios en vidas. Siete. No leí la letra chiquita: venían con gato.» Se lame, se detiene, se disculpa. «En unos días le tengo su copia certificada.» La boleta de la voz se va volando, hecha paloma.'; } },
      ],
    },
    gato2: {
      cara: 'gato', dios: '#ffcf6a', trama2: true,
      texto: () => S().bar.pis.length >= 7 ? 'Aquí está su copia certificada. Un poco húmeda. Cláusula nueve: «Las siete prendas se pueden desempeñar. Vuelvan a sus dueños y el barrio volverá al suyo». Siéntese. Lo demás no se cuenta parado.'
        : 'No le puedo dar fe a lo que usted no ha investigado. Le faltan testigos, joven: lleva muy pocas versiones de aquella noche. Pregunte, pregunte. Yo aquí lo espero, en el sol.',
      ops: () => { const ya = () => { flag('copia'); flag('verdad'); p('verdad'); S().hist.cola.push('cap5'); luego('contar', 2); }; return S().bar.pis.length >= 7 ? [
        { t: 'Sentarte', a: () => { ya(); return 'Se quita los lentes, los limpia con la cola y empieza por el principio. Te lo cuenta todo, sin prisa, hasta que amanece.'; } },
        { t: 'Quedarte de pie', a: () => { ya(); return 'Aguantas parado hasta la parte de las velas. Luego te sientas en el piso. Se te sube a las piernas, como gato, y sigue hablando, como licenciado, hasta que amanece.'; } },
      ] : [{ t: 'Seguir preguntando', a: () => { luego('gato2', 5); return 'Asiente, se estira como bolillo y se queda dormido a media firma. En el diario tienes apuntado lo que ya te han contado.'; } }]; },
    },
    contar: {
      cara: 'abuela', trama2: true,
      texto: () => 'Así que eso fue. Cuarenta años diciendo que el viejo se jugó el barrio, y el viejo nos estaba pagando los días. ¿Se lo contamos a la gente, mijo?',
      ops: () => { const v = escala(1.5); return [
        { t: 'A todos, y en el micrófono', a: () => { flag('contado'); M.cambiarRep(15); gente(3, 4); return 'Sonido Guajolotrón le baja a la cumbia por primera vez en su vida. Nadie dice nada. Don Beto se quita la gorra. Luego, toda la calle. Esa tarde el dominó se juega calladito.'; } },
        { t: 'Que cada quien se entere a su tiempo', a: () => { flag('callado'); M.cambiarRep(6); return '«Él tampoco quiso presumir», dice Doña Chelo. Esa noche amanece una veladora en tu puerta. Luego dos. Luego nueve. Alguien ya lo sabía.'; } },
        { t: `Cobrarles cuarenta años de intereses (${$(v)})`, a: () => { cobra(v); flag('cobrado'); M.cambiarRep(-16); return `Pagan. Todos, sin decir una palabra. Es la peor ganancia que has hecho, y el gato te retira el habla. Justo ahora que ya la tenía.`; } },
      ]; },
    },

    /* ===== sexta boleta: la de enfrente ===== */
    renata1: {
      cara: 'renata', trama: true, voz: 'renata-s', si: s => s.dia >= 9 && visto('caja'),
      texto: () => 'Vengo de enfrente. Del local que sí prende. Renata Garra, mucho gusto; el gusto es tuyo. Te propongo algo: quien cierre menos tratos en la semana le barre la banqueta al otro.',
      ops: () => { const va = () => { abre('enfrente'); b().riv.desde = S().dia; B.surtir(); }; return [
        { t: 'Trato hecho', a: () => { va(); return 'Te aprieta la mano como quien aprieta una tuerca. «Empezamos el lunes. Ve comprando escoba.» Cruza la calle sin fijarse si vienen coches. No vienen: le tienen miedo.'; } },
        { t: '¿Garra? ¿Como Don Nicanor?', a: () => { va(); rel(1); return '«Es mi abuelo. De él no se habla antes de las doce. Ni después.» El gato se esconde. «Empezamos el lunes», dice, y se lleva un dulce del mostrador, mirándote a los ojos.'; } },
        { t: 'Decirle que barra de una vez', a: () => { va(); rel(-1); calle(4); return '«Ah, salió bravo.» Se ríe, y por un segundo parece buena persona. «Empezamos el lunes. Y la escoba la pones tú.»'; } },
      ]; },
    },
    jugada: {
      cara: 'renata',
      texto: () => { const r = b().riv, h = r.hist.at(-1); return `${h ? (h[0] >= h[1] ? ['(Barriendo tu banqueta.) ', '(Recargada en la escoba.) ', '(Sin soltar el recogedor.) ', '(Juntando tu basura con mucha dignidad.) '] : ['(Señalándote una basurita.) ', '(Viéndote barrer, con un café.) ', '(Pasándole el dedo a su banqueta.) ', '(Dándote una escoba con moño.) '])[S().dia % 4] : ''}${B.JUGADAS[r.jug].t}`; },
      ops: () => B.JUGADAS[b().riv.jug].ops.map((o, i) => { const c = B.cobroJugada(o); return { t: o[0] + (c ? ` (${$(c)})` : ''), ...(c ? puede(c) : {}), a: () => B.contestar(i) }; }),
    },
    renata2: {
      cara: 'renata', trama: true, si: () => b().riv.g + b().riv.p >= 1 && M.diaSemana() !== 0,
      texto: () => 'Oye. ¿Tu abuelo hablaba dormido? El mío sí. Cuenta cajas. Una, dos, tres… hasta catorce. Y luego llora. No le digas a nadie que te dije.',
      ops: () => [
        { t: 'El mío ya no sabe ni cómo me llamo', a: () => { p('cajas'); rel(2); return 'Se quedan los dos recargados en la misma pared, viendo pasar una combi. «Qué par de viejos», dice. Se va sin despedirse. A los tres pasos se despide.'; } },
        { t: '¿Cajas de qué?', a: () => { p('cajas'); rel(1); return '«De nada. Olvídalo.» Se va y deja la escoba. Regresa por la escoba. «De algo que pesa mucho», dice, y ahora sí se va.'; } },
        { t: 'Decirle que ese chisme vale dinero', a: () => { p('cajas'); rel(-3); calle(-6); return '«¿Ves? Por eso no se le puede contar nada a un Colmillo.» Esa tarde baja sus precios. Todos. Nada más del coraje.'; } },
      ],
    },
    renata3: {
      cara: 'renata', trama: true, si: s => b().riv.g + b().riv.p >= 3 && s.tienda >= 2 && M.diaSemana() !== 0,
      texto: () => 'Voy a comprar la fonda, la peluquería y el puesto de Doña Petra. Con papeles y todo. Al rato, hasta tú me vas a pagar renta. ¿Qué? Así se hacen los negocios.',
      ops: () => { const c = escala(0.7), d = escala(1.2); return [
        { t: `Armar una tanda para que nadie venda (${$(c)})`, ...puede(c), a: () => { paga(c); flag('tandaBarrio'); M.cambiarRep(10); calle(10); return 'Doña Tuper lleva la libreta, el Filetes pone el cochinito y el padre Limosnas pone la culpa. Nadie vende. Renata cuenta los locales que no pudo comprar. Y a la gente que hay en tu puerta.'; } },
        { t: '¿Para qué quieres un barrio vacío?', a: () => { flag('fondaViva'); rel(3); return '«Para que no se me muera», se le sale. Se enoja contigo por haberlo oído. Al otro día, los tres locales amanecen con un letrero: «No está en venta. De nada».'; } },
        { t: `Ganarle y comprar tú la fonda (${$(d)})`, ...puede(d), a: () => { paga(d); flag('fonda'); rel(-2); calle(8); gente(2, 8); return 'Ahora la fonda es tuya, y tu primer acto como dueño es lavar trastes. Ocho días la gente come allá y compra acá. Doña Petra te cobra igual que a todos.'; } },
      ]; },
    },
    renata4: {
      cara: 'renata', trama: true, si: s => sabe('socio') && s.tienda >= 3 && b().riv.desde && M.diaSemana() !== 0,
      texto: () => f('renataTabla') ? 'No he podido dormir por culpa de tu tabla. Mi abuelo juró que el tuyo le robó este local. Enséñamela otra vez.' : 'Me dijeron que tienes una tabla con mi apellido. Mi abuelo juró que el tuyo le robó este local. Enséñamela.',
      ops: () => { const v = escala(0.1); return [
        { t: 'Enseñársela', a: () => { rel(3); return 'Pasa el dedo por la G. Luego por la Y, que es la letra que más le pesa. «Socios», dice. «Llevo toda la vida viéndolos feo desde la ventana, y eran socios.»'; } },
        { t: 'Que se la enseñe su abuelo', a: () => '«Mi abuelo no enseña ni la hora.» Se asoma por encima de tu hombro y alcanza a leer. Se va caminando despacito. En ella, eso es gritar.' },
        { t: `Cobrarle la entrada (${$(v)})`, a: () => { cobra(v); rel(-2); return 'Paga, lee y te pide recibo. «A nombre de Garra», dice. «Con G de “ganas de que te calles”.»'; } },
      ]; },
    },
    renata5: {
      cara: 'renata', trama: true, si: s => hace('renata4') >= 5 && s.tienda >= 4 && M.diaSemana() !== 0,
      texto: () => 'Abrí la caja fuerte de mi abuelo. No hay dinero. Hay una boleta en blanco y una cajetilla sin abrir, de hace cuarenta años. Mi abuelo no fuma. Nunca ha fumado.',
      ops: () => [
        { t: 'Juntarla con las otras seis', a: () => { p('cigarros'); bol('amistad', 1); rel(1); return 'Embona: es la sexta. Las demás traen una prenda escrita. Esta, un cuadro vacío y el rayón de una pluma que se arrepintió. Renata se sienta en tu banqueta. Hoy no la barre nadie.'; } },
        { t: 'Decirle que algún día le va a contar', a: () => { p('cigarros'); bol('amistad', 1); rel(2); return '«¿Y si no?» No tienes respuesta, así que le das una concha. Se la come completa. Te deja la boleta en blanco: es la sexta, y le falta quien la firme.'; } },
      ],
    },
    renata6: {
      cara: 'renata', trama: true, si: s => hace('confiesa') >= 2 && b().riv.rel >= 4 && M.diaSemana() !== 0,
      texto: () => 'Quité mi letrero. No me mires así, nada más lo estoy lavando. …Oye. ¿Y si colgamos uno solo, en medio de la calle? «Colmillo y Garra.» La G la pago yo.',
      ops: () => [
        { t: 'Colgarlo entre los dos', a: () => { flag('aliada'); rel(4); Object.assign(b().riv, { calle: 100, jug: '', cli: 0, efe: 0 }); S().enc.pend = S().enc.pend.filter(x => x.id !== 'jugada'); M.cambiarRep(8); return 'Lo cuelgan de lado a lado, chueco, y nadie lo endereza. El semáforo de la esquina queda abajo de los dos apellidos. Desde ese día dura más en verde.'; } },
        { t: 'Mejor seguimos compitiendo', a: () => { flag('rivalAmiga'); rel(2); return '«Menos mal», suspira. «Ya me estaba dando urticaria.» Al otro día tu banqueta amanece barrida. Y la suya, llena de tu basura, con un moño.'; } },
      ],
    },

    /* ===== séptima boleta: los recuerdos del abuelo. La vitrina ===== */
    recuerdo0: {
      cara: 'anselmo', trama: true, si: s => visto('caja') && s.dia >= 15,
      texto: () => '¡Ramiro! No. ¿Rigoberto? No me digas, lo tengo en la punta de la lengua, que ya no tengo. Qué pena. Me acuerdo de tu cara, de tus rodillas raspadas… y del nombre, nada.',
      ops: () => { const va = () => { abre('vitrina'); bol('recuerdos', 1); }; return [
        { t: 'Decirle tu nombre', a: () => { va(); return '«No, no, así no se vale. Me tengo que acordar yo.» Señala la vitrina vacía del fondo. «Ahí estaban mis cosas. Con las cosas me acordaba de las cosas.» Ya puedes volver a llenarla.'; } },
        { t: '¿Desde cuándo se le olvida todo?', a: () => { va(); return '«Desde… ¿ves?» Se ríe solito. «Cada Día de Muertos amanecía con un hueco nuevo. Yo creí que era la edad.» Mira la vitrina vacía del fondo. Si la llenas con cosas como las suyas, a lo mejor vuelve algo.'; } },
      ]; },
    },
    rec_cocina: recuerdo('Huele a café… ¡Ya me acordé! Lo hacían tan cargado que la cuchara se quedaba parada. Yo decía: «Con este café revive un muerto». Mira nada más quién habla.',
      ['Preguntarle qué más', 'Se acuerda de la lata azul, del piso recién trapeado y de una mano chiquita que se robaba el piloncillo. «¿Esa mano era tuya, Ruperto?» Ya casi.'],
      ['Hacerle una taza', 'La pones en la repisa. En la mañana el café sigue ahí, pero ya no huele. Se lo tomó como se lo toman ellos.']),
    rec_patio: recuerdo('¡El trompo! Te enseñé a bailarlo en la uña. Lloraste porque se te voló a la azotea, y yo me subí por él. Tenía sesenta y un años. Me quedé allá arriba hasta la cena.',
      ['Decirle que sí te acuerdas', '«¿Verdad que sí? ¡Y me bajaron los bomberos!» Baila el trompo en la palma, sin trompo. «Eras muy necio, Rubén. Igual que… bueno, igual que yo.»'],
      ['Preguntarle si le dolió', '«¿La caída? No me caí: aterricé.» Se soba una cadera que ya no tiene, y se le nota lo contento.']),
    rec_arena: recuerdo('Domingo, tercera fila. Te cargué en los hombros para que vieras a Relámpago Negro. Tú viste todo. Yo vi puras espaldas. La mejor función de mi vida.',
      ['Contarle quién ganó', 'Te oye la pelea completa, golpe por golpe, treinta y tantos años después. En la tercera caída se pone de pie. «¡Lo sabía! Digo… me lo imaginaba.»'],
      ['Ofrecerle tus hombros', 'Se trepa. No pesa nada. «Ah, caray. Desde aquí sí se ve», dice, viendo la calle vacía como si estuviera llena.']),
    rec_salon: recuerdo(() => bol('baile') === 3 ? 'En este disco conocí a Chelo. Traía un vestido verde y me pisó. Le dije: «Señorita, ese pie era el bueno». Ya me acordé del pisotón… y ahora también de la cara.' : 'En este disco conocí a… a… Traía un vestido verde. Me pisó. Le dije: «Señorita, ese pie era el bueno». ¿Por qué me acuerdo del pisotón y no de la cara?',
      ['Poner el disco', 'Suena rayado y bonito. Doña Chelo pasa por la banqueta, frena, y sigue de largo con otro paso: uno, dos, tres. Tu abuelo no le quita los ojos de encima.'],
      ['Preguntarle de qué color eran los zapatos', '«Rojos. ¡Rojos!» Le brillan los botones. Corre a decírselo a alguien, atraviesa la pared y regresa. «¿A quién se lo iba a decir?»']),
    rec_oficio: recuerdo('Con esta máquina hacía las boletas. Si alguien no traía qué empeñar, le recibía un chiste. Tengo cuatrocientos chistes vencidos. Ninguno es bueno.',
      ['Pedirle el peor', () => { flag('chiste'); return 'Es tan malo que se cae un cuadro. Se lo aprendes con pausas y todo. Hay alguien allá abajo que no ha oído un chiste nuevo en quinientos años.'; }],
      ['Preguntarle por qué los aceptaba', () => { flag('chiste'); return '«Porque se iban riendo, y el que se va riendo, vuelve.» Te enseña el que más usaba. Es malísimo. Te lo guardas para cuando de veras haga falta.'; }]),
    rec_abajo: recuerdo('Este caracol me lo dio un señor con plumas. «Cuando te falte aire, sóplale», me dijo. Aquella noche le soplé. Por eso se asomaron los de arriba. Por chismosos.',
      ['Soplarle tú', 'Suena a mar, a cerro y a microbús. Dos cuadras más allá, un perro se sienta derechito. Alguien, en algún lado, ya te anotó en su lista de buenos.'],
      ['Preguntarle qué vieron', '«Que yo no lloraba. Lloraba tantito, pero de lado.» Se le van los ojos a la puerta del cuarto de atrás. No sabe por qué. Tú empiezas a saber.']),
    rec_viaje: recuerdo('Un tren. Íbamos a ir al mar, los tres. Yo cada año decía: «El próximo». Si un día vas, mójate los pies por mí. Con calcetines, para que se sienta de veras.',
      ['Prometerle que irás', '«No me lo prometas: tráeme arena.» Se queda viendo el trenecito. Da una vuelta a la vitrina y pita, sin que nadie le haya dado cuerda.'],
      ['Preguntarle quiénes eran los tres', '«Ella, yo y… el chamaco. El de las rodillas raspadas.» Te mira las rodillas. Traes pantalón largo desde hace años, pero igual te las mira.']),
    rec_nombre: {
      cara: 'anselmo', trama2: true,
      texto: () => `${S().nombre}. …¿Así te llamas, verdad? ¡${S().nombre}! Lo escogí yo. Aquella noche lo dije antes que nadie, bajito, para que no lo oyera la visita. ¿Cómo se me fue a olvidar?`,
      ops: () => { const ya = () => { bol('recuerdos', 3); flag('nombreAbuelo'); M.cambiarRep(3); }; return [
        { t: 'Decirle que sí, así me llamo', a: () => { ya(); return 'No lo puedes abrazar. Pero te paras justo donde está él, y se siente como cuando uno entra a la cocina y ya hay café. La última boleta se dobla sola y se va volando, hecha paloma.'; } },
        { t: 'No poder decir nada', a: () => { ya(); return '«No digas nada, mijo, que luego se te olvida.» Repite tu nombre bajito, para que no se le vaya. La última boleta se dobla sola y se va volando, hecha paloma.'; } },
      ]; },
    },

    /* ===== encargos ===== */
    encargo: {
      cara: d => d.e.cara, variante: d => M.cliente(M.persona(d.e.cara).id)?.variante || 0,
      texto: d => `${d.e.mot}. Necesito ${B.describe(d.e)}. ¿Me ${B.lo(d.e)} consigue en ${d.e.vence - M.estado().dia} días?`,
      ops: d => { const v = M.redondear(d.e.tope * 0.12), pct = Math.round(d.e.k * 100); return [
        { t: 'Apuntarlo en la libreta', a: () => { abre('encargos'); B.aceptar(d.e); return `${M.elegir(['Hecho.', 'Apuntado.', 'Queda en la libreta.', 'Trato hecho, y con letra bonita.'])} Paga ${pct} % de lo que valga, hasta ${$(d.e.tope)}. Si te cae algo así, entrégalo desde la pestaña de Encargos antes de abrir.`; } },
        { t: `Apuntarlo con anticipo (${$(v)})`, a: () => { abre('encargos'); d.e.ant = true; B.aceptar(d.e); cobra(v); return `Te deja ${$(v)} ${M.elegir(['y una mirada', 'contados dos veces', 'y no suelta el recibo', 'y se queda viéndolos hasta que los guardas'])}. El resto, ${Math.round(pct * 0.85)} % de lo que valga, contra entrega. Pero si le quedas mal, se va a enterar toda la cuadra.`; } },
        { t: 'Decirle que ahorita no puedes', a: () => { b().enc.ult = S().dia; return M.elegir(['Se va a buscarle por otro lado. «Ahorita», repite, contando con los dedos. Nadie sabe cuánto es ahorita.', '«No se apure», te dice, y se va apurando el paso.', 'Dobla su papelito, se lo guarda y suspira para que lo oigan hasta la esquina.', 'Dice que no hay problema, con cara de que sí hay.', '«Será para la otra.» Se lleva su papelito y un dulce del mostrador.', 'Tacha tu nombre de una lista. Todavía le quedan cuatro.']); } },
      ]; },
    },

    /* ===== los días de fiesta ===== */
    padre: {
      cara: 'chamaco',
      texto: () => 'Es para mi papá. Traigo once pesos, una corcholata y un diente. El diente es mío. ¿Qué me alcanza?',
      ops: () => { const it = barata(); return [
        { t: it ? `Venderle por once pesos: ${minus(M.nombreObjeto(it))}` : 'Venderle algo por once pesos', si: !!it, no: 'Tu bodega está vacía', a: () => { M.quitar(it.id); cobra(11); M.cambiarRep(8); return 'Cuenta los once, uno por uno, y te deja el diente de propina. En la noche pasa su papá a darte la mano. No dice nada. Aprieta.'; } },
        { t: 'Ayudarle a hacer una tarjeta', a: () => { M.cambiarRep(3); return 'La tarjeta dice: «Vale por un hijo». Se la lleva corriendo. Regresa por la corcholata.'; } },
        { t: 'Decirle que vuelva con su mamá', a: () => { M.cambiarRep(-2); return 'Se va arrastrando los tenis. El gato te mira. Tu abuelo, desde la foto, también.'; } },
      ]; },
    },
    mula: {
      cara: () => b().riv.desde ? 'renata' : 'bolero',
      texto: () => 'Hoy es Día de la Mula, así que… felicidades. Es la tradición, no te ofendas. La mulita la hice yo. La cara la copié de ti.',
      ops: () => { const c = escala(0.03); return [
        { t: 'Ponerla en el aparador', a: () => { rel(2); M.cambiarRep(1); return 'Queda en primera fila, con su letrero: «No se vende». Del otro lado de la calle alguien pega la nariz al vidrio y hace como que no.'; } },
        { t: `Contestar con una más grande (${$(c)})`, ...puede(c), a: () => { paga(c); rel(1); gente(1, 2); return 'De metro y medio, con alforjas. Para el mediodía hay mulas cruzando la calle en los dos sentidos, y se tiene que meter Barraza a dirigir el tránsito.'; } },
        { t: 'Ofenderte', a: () => { rel(-2); return '«¿Ves? Igualita.» Y sí: hasta la mula puso esa misma cara.'; } },
      ]; },
    },
    diagato: {
      cara: () => bol('voz') === 3 ? 'gato' : 'chamaco',
      texto: () => bol('voz') === 3 ? 'Hoy es mi día. Agradecería silencio, sombra y un sobre del húmedo. No del seco: del húmedo. Que conste en actas.' : '¡Es el Día del Gato! Le trajimos un pastel de atún al Licenciado. Somos catorce. ¿Podemos pasar los catorce?',
      ops: () => { const c = escala(0.03); return bol('voz') === 3 ? [
        { t: `Servirle del húmedo (${$(c)})`, ...puede(c), a: () => { paga(c); return 'Come sin hacer ruido. Luego empuja con la pata algo que traía escondido desde marzo. ' + regalo({ rarMin: 1, seguro: true }); } },
        { t: 'Ponerlo a trabajar', a: () => { M.cambiarRep(3); return 'Sella tres contratos, dos facturas y tu camisa. «Horas extra», dice, y las anota. Se duerme encima de la cuenta, para que no la veas.'; } },
      ] : [
        { t: 'Que pasen los catorce', a: () => { M.cambiarRep(5); gente(2, 2); return 'El Licenciado recibe en audiencia, de uno en uno. A las dos horas pide receso. Nadie rompió nada, excepto el gato.'; } },
        { t: 'Que lo feliciten por la ventana', a: () => { M.cambiarRep(1); return 'Catorce narices en el vidrio. El gato pasa de un lado a otro, como reina en carroza. El pastel de atún te lo quedas tú. Huele tres días.'; } },
      ]; },
    },
    diabuelo: {
      cara: 'abuelo',
      texto: () => 'Hoy es mi día y nadie me ha regalado nada. Bueno, un suéter. Estamos a treinta y cuatro grados. ¿No me lo cambias por algo?',
      ops: () => { const it = barata(); return [
        { t: it ? `Cambiárselo por: ${minus(M.nombreObjeto(it))}` : 'Cambiárselo por algo', si: !!it, no: 'Tu bodega está vacía', a: () => { M.quitar(it.id); M.cambiarRep(8); M.relacion(M.persona('abuelo'), 2, 'bien'); return 'Se va presumiendo por toda la cuadra. Tú te quedas con el suéter, que pica, pero huele a que alguien lo tejió pensando en alguien.'; } },
        { t: 'Ponértelo y jugar dominó con él', a: () => { M.cambiarRep(4); return 'Sudas seis partidas. Las pierdes todas. «Tu abuelo hacía esa misma cara», te dice, contentísimo.'; } },
        { t: 'Venderle hielo', a: () => { const v = escala(0.05); cobra(v); M.cambiarRep(-2); return `Le sacas ${$(v)} por una bolsa. Te felicita por el negocio, pero el dominó de hoy lo juega de espaldas a tu puerta.`; } },
      ]; },
    },
    utiles: {
      cara: 'maestra',
      texto: () => 'Lista de útiles de 3.º B: un globo terráqueo, una lupa y un adulto responsable. Del último ya me dijeron que no hay. ¿Con qué coopera usted?',
      ops: () => { const it = barata(); return [
        { t: it ? `Donar: ${minus(M.nombreObjeto(it))}` : 'Donar una pieza', si: !!it, no: 'Tu bodega está vacía', a: () => { M.quitar(it.id); M.cambiarRep(9); gente(2, 3); return 'Treinta niños le hacen una exposición de una hora. Ya nadie en el barrio sabe tanto de esa pieza. Tres días llegan sus mamás a conocerte.'; } },
        { t: 'Dar una clase de regateo', a: () => { if (gana(0.45 + M.hab('carisma') * 0.05)) { M.cambiarRep(6); return 'Entran a clase treinta niños y salen treinta comerciantes. Al recreo ya te vendieron tu propia torta. Miss Regla te pone nueve.'; } return 'A los cinco minutos te bajaron el sueldo, la autoestima y el gis. Miss Regla te manda al rincón «para que reflexione».'; } },
        { t: f('aliada') ? 'Mandarla con Renata' : 'Mandarla con la competencia', a: () => { rel(1); calle(-3); return 'Renata les vende treinta lupas y una tarjeta de cliente frecuente. A cada niño. Al rato te manda una lupa a ti, con recado: «Para que me veas ganar».'; } },
      ]; },
    },
    grito: {
      cara: 'candidato', lugar: 'plaza',
      texto: () => 'Vecino, se me fue la voz de tanto prometer. ¿Da usted el Grito desde el balcón? Acuérdese: primero los héroes, al último los tacos.',
      ops: () => { const v = escala(0.5); return [
        { t: '«¡Vivan los que nos dieron barrio!»', a: () => { M.cambiarRep(10); gente(2, 3); return 'La plaza contesta tan fuerte que se prenden dos alarmas y se apaga un bebé. Tres días la gente te saluda como si fueras prócer.'; } },
        { t: '«¡Viva Doña Chelo!»', a: () => { M.cambiarRep(7); if (b().riv.desde) rel(1); return 'Contestan hasta los de la otra colonia. Doña Chelo se tapa la cara con el rebozo, pero no se tapa la sonrisa. «¡Viva!», grita Renata, desde su balcón.'; } },
        { t: '«¡Vivan los que me deben!»', a: () => { if (M.prob(0.6)) { cobra(v); return `Silencio. Luego, uno por uno, tres señores se acercan a pagar: ${$(v)}. Nunca se había visto patriotismo igual.`; } M.cambiarRep(-3); return 'Silencio. Un cuete solitario sube, lo piensa y truena sin ganas.'; } },
      ]; },
    },
    lucha: {
      cara: 'luchadora', lugar: 'plaza',
      texto: () => 'Hoy hay función en la calle: ring de verdad y costales de mentiras. Relámpago Negro contra mí. ¿A quién le vas? Piénsale, que vivo a dos cuadras.',
      ops: () => { const c = escala(0.4), ap = (pr, k, si, no) => () => { if (M.prob(pr)) { cobra(Math.round(c * k)); return `${si} Ganas ${$(Math.round(c * k))}.`; } paga(c); return `${no} Pierdes ${$(c)}.`; }; return [
        { t: `Apostarle a la Viuda (${$(c)})`, ...puede(c), a: ap(0.56, 1, 'Le aplica «la quincena»: lo aprieta y no lo suelta en quince días. Tres palmadas y se acabó.', 'Relámpago la vence sin querer: estornudó. Ella exige la revancha, y a ti te exige una explicación.') },
        { t: `Apostarle a Relámpago (${$(c)})`, ...puede(c), a: ap(0.46, 1.4, 'Vuela desde la tercera cuerda, desde un poste y desde un puesto de elotes. Cae bien en los tres.', 'Se lanza desde la tercera cuerda, pero la Viuda ya iba en la tienda por un refresco.') },
        { t: 'Apostarle al réferi', a: () => { M.cambiarRep(4); return 'Por primera vez en la historia, gana el réferi. Llora. Dice que esto es para su mamá, que siempre le gritó «vendido» con cariño.'; } },
      ]; },
    },
    sanjudas: {
      cara: 'metalero',
      texto: () => 'VENGO EN PEREGRINACIÓN DESDE NEZA. ME DUELEN LOS PIES Y EL ALMA. ¿Tiene agüita? De jamaica, si se puede.',
      ops: () => { const c = escala(0.12), v = escala(0.25); return [
        { t: `Sacar una mesa con agua para todos (${$(c)})`, ...puede(c), a: () => { paga(c); M.cambiarRep(11); gente(3, 3); return 'Pasan cuatro mil y todos dan las gracias. El Necro reparte los vasos con voz de ultratumba: «BENDECIDO». Tres días no cabe la gente.'; } },
        { t: 'Darle la tuya', a: () => { M.cambiarRep(3); gente(1, 3); return 'Se la toma de un trago y te pega una estampita en la caja. «PARA LAS CAUSAS DIFÍCILES», dice, viendo tus cuentas.'; } },
        { t: `Vender veladoras en la puerta (${$(v)})`, a: () => { cobra(v); M.cambiarRep(-2); return `Vendes ${$(v)} en una hora. Una señora te compra tres y las prende por ti. No sabes si agradecerle.`; } },
      ]; },
    },
    calaverita: {
      cara: 'chamaco',
      texto: () => '¿Me da mi calaverita? Yo soy vampiro, este es un taco y ella es «mi mamá cuando ve mi cuarto». Esa sí da miedo.',
      ops: () => { const c = escala(0.03); return [
        { t: `Darles dulces a los tres (${$(c)})`, ...puede(c), a: () => { paga(c); M.cambiarRep(5); gente(2, 2); return 'Se corre la voz. A los diez minutos hay sesenta tacos, once vampiros y tres que no traen disfraz. A esos tres mejor les das doble.'; } },
        { t: 'Contarles un cuento de tu abuelo', a: () => { M.cambiarRep(4); return 'Les cuentas el de la Muerte y el café. Se quedan mudos. «¿Y es cierto?», pregunta el taco. Atrás de ellos, tu abuelo dice que sí con la cabeza.'; } },
        { t: 'Apagar la luz y hacer como que no hay nadie', a: () => { M.cambiarRep(-3); return 'Se ve clarito el resplandor de tu celular. «Es un tacaño», dice la que da miedo, y pone una huevera en tu puerta. Por ahora, vacía.'; } },
      ]; },
    },
    altar: {
      cara: 'abuela',
      texto: () => 'Ya es hora de ponerle su altar, mijo. Papel picado, cempasúchil, pan… y algo que a él le gustara. ¿Qué le ponemos a tu abuelo?',
      ops: () => [
        { t: 'Café, y una silla de más', a: () => { flag('altar', 2); flag('silla'); return '«¿De más para quién?» La acomodas frente al pan. Doña Chelo cuenta las tazas: una para él, una para ti y otra. Se persigna, pero la sirve hasta arriba.'; } },
        { t: 'Las cosas de su vitrina', si: B.llenas() >= 1, no: 'Todavía no llenas ninguna sala', a: () => { flag('altar', 2); return 'Cada cosa junto a su veladora. A media noche se oye que alguien les da cuerda, las toca y las regresa a su lugar. Chuecas, pero contentas.'; } },
        { t: 'Un letrero: «Ahorita vuelvo»', a: () => { flag('altar', 1); M.cambiarRep(2); return 'Es el que él colgaba para irse a comer. Doña Chelo se ríe, y luego ya no se ríe, y luego se vuelve a reír.'; } },
      ],
    },
  };

  /** Un recuerdo que vuelve: dos maneras de quedarse un ratito con él. */
  function recuerdo(texto, ...ops) {
    return { cara: 'anselmo', trama2: true, texto: () => typeof texto === 'function' ? texto() : texto, ops: () => ops.map(([t, r]) => ({ t, a: () => typeof r === 'function' ? r() : r })) };
  }
  function sospechosos() {
    const mal = r => () => { luego('fortuna2b', 4); return r; }; return [
      { t: 'Al Rey Billete', a: mal('Van a preguntarle. «¿Suerte? No, reina: autotune.» Regresan con un autógrafo y sin suerte. La tía promete seguirle buscando.') },
      { t: 'Al diablo de la pastorela', a: () => { luego('luzsuerte', 3); return '«¡Claro! Veintidós años seguidos le toca el papel principal, y actúa pésimo.» Se persigna con la mano buena. Luzbel ya sabe que lo andan buscando.'; } },
      { t: 'A Don Nicanor', a: mal('Lo van a ver de lejos. Se le poncha una llanta, le atina una paloma y no encuentra las llaves. «No. Este tampoco la trae», dice la tía, casi con lástima.') },
    ];
  }
  function nombres() {
    const mal = n => ({ t: `Usted es ${n}`, a: () => { luego('pinceles4b', 4); return `Lo prueba en voz alta. «${n.split(' ')[0]}…» Le aprieta de los hombros. Te lo devuelve con pena. «Piénsele, jefe. Capaz que alguna vez se lo dije. O salió en el periódico.»`; } });
    return [mal('Casimiro Brocha'), { t: 'Usted es Serafín Bermellón', a: () => { bol('firma', 3); if (!b().deco.tengo.includes('todos-letrero')) b().deco.tengo.push('todos-letrero'); b().deco.usa.letrero = 'todos'; return 'Se le cae el pincel. Lo recoge y firma sin temblar, con una ese que da tres vueltas. «Quédese la tabla, jefe. Y cuélguela derecha.» La boleta se dobla sola y se va volando, hecha paloma.'; } }, mal('Próspero Lienzo')];
  }
  function perico() {
    const it = mejor('musica'), ya = r => { bol('voz', 2); luego('gato1', 1); return r; }; return [
      { t: 'Regatearle al perico', a: () => gana(0.35 + M.hab('carisma') * 0.055) ? ya('Tres semillas. Dos semillas. Semilla y media. Cierran en una y un cacahuate. Factura tose, carraspea y se queda sin palabras. El gato cacha algo en el aire y se lo traga.') : (luego('voz3b', 3), 'Te saca nueve semillas, un cacahuate y la dignidad. «¡Muy caro, muy caro!», grita, y se guarda la voz. Habrá que volver otro día.') },
      { t: it ? `Cambiársela por: ${minus(M.nombreObjeto(it))}` : 'Cambiársela por algo de música', si: !!it, no: 'No tienes nada de música', a: () => { M.quitar(it.id); return ya('Factura oye la primera nota y se enamora. Suelta la voz como quien suelta una maleta, y el gato la cacha en el aire. Desde hoy el perico nada más canta. Horrible, pero feliz.'); } },
      { t: 'Enseñarle una grosería nueva', a: () => { M.cambiarRep(-3); return ya('Doña Chelo te va a matar. Pero a Factura se le cae la voz vieja de la risa. El gato la cacha en el aire, se la traga y se acomoda la corbata.'); } },
    ];
  }

  /* ===== lo que cambia en las visitas que ya existían ===== */
  const cambia = {
    anselmo1: { ops: () => [
      { t: '¿Con quién, abuelo?', a: () => 'Señala el piso. Luego señala más abajo. «Con el de mero abajo. Le regateé siete horas. ¿Por qué? Fíjate que ya no me acuerdo, Rigoberto.» Tú no te llamas Rigoberto. Canta un gallo y se desvanece a la mitad de la palabra «pagaré».' },
      { t: '¿De cuánto estamos hablando?', a: () => `«Veinticinco millones… o el barrio, con todo y perros.» Se acomoda el sombrero. «Vence el día ${D.REGLAS.ultimoDia}, Día de Muertos. A mí se me hizo muchísimo tiempo, Ramón.» Tú no te llamas Ramón.` },
      { t: 'Darle un abrazo', a: () => { M.cambiarRep(1); const v = escala(0.5); cobra(v); return `Lo atraviesas y abrazas la caja registradora. Atrás había un sobre con ${$(v)}. «Para eso era el abrazo», dice, muy orgulloso.`; } },
    ] },
    cafe: { ops: () => [
      { t: '¿Quién era ese señor?', a: () => { p('cafe'); return '«Muy alto, muy flaco, muy educado. Se limpió los huesos en el tapete antes de entrar.» Se queda con la cuchara en el aire. «De lo demás no me acuerdo. Y yo me acuerdo hasta de lo que no pasó.»'; } },
      { t: '¿Y no le dio miedo?', a: () => { p('cafe'); M.cambiarRep(2); return '«Miedo da la renta.» Te acomoda el cuello de la camisa. «Ese señor se tomó sus tres tazas y me dio las gracias. Nadie le había dado de cenar en su vida, pobre.»'; } },
    ] },
    nicanor: { ops: () => { const l = E.nicanor.viejas(); return sabe('socio') ? [{ t: 'Enseñarle la tabla de «Colmillo y Garra»', a: () => { u.frag(4); return 'Se queda viendo la palabra GARRA. «Esa tabla la tiré yo mismo al fuego», dice. «No se quemó.» Te pone el último pedazo en la mano, para que te la lleves de su vista. Ya tienes el Colmillo completo.'; } }, ...l.slice(0, 2)] : l; } },
    confiesa: {
      si: s => s.tienda >= 6 && visto('nicanor') && s.fragmentos.length >= 4 && s.dia >= s.diaMudanza + 5,
      texto: () => 'Las cajas eran mías. Catorce, de cuetes de Tultepec, abajo de donde dormía medio barrio. Tu abuelo pidió que cada quien pusiera algo suyo. Yo dije que iba por cigarros.',
      ops: () => { const v = escala(2); return [
        { t: 'Darle la boleta en blanco y una pluma', si: bol('amistad') >= 1, no: 'Te falta encontrar la sexta boleta', a: () => { p('cuetes'); bol('amistad', 3); flag('perdon'); rel(4); M.cambiarRep(6); return 'Se tarda más en agarrar la pluma que en escribir. En «prenda» pone: «un amigo». Firma, cuarenta años tarde. La boleta se va volando, hecha paloma, y él por fin tira la cajetilla.'; } },
        { t: 'Perdonarlo y ya', a: () => { p('cuetes'); flag('perdon'); rel(2); M.cambiarRep(4); return `Se le quiebra algo que no es la voz. ${S().infinito ? '«Cuarenta años ensayé esto, y me salió más corto.»' : '«Cuando bajes, dile que yo firmo de testigo.»'} Deja su sombrero en el mostrador. Quién sabe si para siempre.`; } },
        { t: `Cobrarle el favor (${$(v)})`, a: () => { p('cuetes'); cobra(v); rel(-2); flag('cobrasteNicanor'); return `Paga ${$(v)} sin regatear. Es la primera vez que lo ves no regatear, y da más miedo que antes.`; } },
        { t: 'Echarlo a la calle', a: () => { p('cuetes'); rel(-3); M.cambiarRep(-2); flag('nicanorEnemigo'); return 'Se va despacio, por la sombra. En la noche, desde tu cama, lo oyes contar: una, dos, tres. A la catorce ya no duermes tú tampoco.'; } },
      ]; },
    },
    anselmo3: {
      texto: () => 'Ya casi es hora, ¿verdad? Yo le hablé de números siete horas. Apréndete esto: la Muerte ya oyó todos los números. Lo que nadie ha hecho nunca es preguntarle a ella qué se le ofrece.',
    },
  };
  return { N, cambia };
};
