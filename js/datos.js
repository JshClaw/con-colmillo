/* Con Colmillo: datos del juego. Todo lo ajustable vive aquí. */
globalThis.DATOS = (() => {

  const RAREZAS = [
    { n: 'Común',      c: '#8f86a6', m: 1 },
    { n: 'Poco común', c: '#2f9e4a', m: 2 },
    { n: 'Raro',       c: '#2f6fe0', m: 4.5 },
    { n: 'Épico',      c: '#9a3fd1', m: 11 },
    { n: 'Legendario', c: '#ff8a1f', m: 30 },
    { n: 'Mítico',     c: '#e8177f', m: 90 },
  ];

  const ESTADOS = [
    { n: 'Todo fregado',    m: 0.35 },
    { n: 'Dado al traste',  m: 0.55 },
    { n: 'Con kilometraje', m: 0.75 },
    { n: 'Bien cuidado',    m: 0.9 },
    { n: 'De paquete',      m: 1 },
  ];

  const CATS = {
    musica:   'Música',
    retro:    'Retro',
    joyas:    'Joyas',
    historia: 'Historia',
    arte:     'Arte',
    deporte:  'Deporte',
    rarezas:  'Rarezas',
    poder:    'Con poder',
  };

  // id, categoría, valor base, [nombre humilde, nombre bueno, nombre de leyenda], dato real
  const TIPOS = [
    ['guitarra', 'musica', 450, ['Guitarra de Paracho sin una cuerda', 'Guitarra de Paracho', 'La guitarra que enamoró a tu abuela'],
      'Paracho, Michoacán, vive de hacer guitarras: casi en cada calle hay un taller.'],
    ['violin', 'musica', 500, ['Violín de mariachi crudo', 'Violín de mariachi titular', 'El violín que hizo llorar al notario'],
      'Un violín se arma con alrededor de 70 piezas de madera.'],
    ['trompeta', 'musica', 250, ['Trompeta de banda de guerra', 'Trompeta de Garibaldi', 'La trompeta que despertó a la colonia'],
      'Los primeros mariachis no llevaban trompeta: eran de puras cuerdas. La trompeta se volvió fija con la radio, en el siglo XX.'],
    ['consola', 'retro', 220, ['Consola pirata de 9,999 juegos', 'Consola con sus dos controles', 'El cartucho que nunca se tuvo que soplar'],
      'La primera consola casera, de 1972, no tenía sonido.'],
    ['camara', 'retro', 260, ['Cámara de fuelle', 'Cámara de fotógrafo de feria', 'La cámara que agarró a todos con los ojos abiertos'],
      'Los primeros retratos fotográficos podían exigir quedarse quieto varios minutos. Por eso nadie salía sonriendo.'],
    ['telefono', 'retro', 110, ['Teléfono de disco con carpetita', 'Teléfono de despacho', 'El teléfono del «no estoy, dile que salí»'],
      'En un teléfono de disco, marcar un 9 tardaba más que marcar un 1.'],
    ['radio', 'retro', 180, ['Radio de la abuela', 'Radio de capilla', 'La radio que narró el gol'],
      'La XEW salió al aire en 1930 con el lema «La voz de la América Latina desde México».'],
    ['gramofono', 'musica', 600, ['Gramófono sin manivela', 'Gramófono de salón de baile', 'El gramófono de la primera serenata'],
      'Los discos antiguos giraban a unas 78 revoluciones por minuto.'],
    ['relojbolsillo', 'joyas', 700, ['Reloj de bolsillo chapeado', 'Reloj de ferrocarrilero', 'El reloj que sí llegó a tiempo'],
      'La bolsita chica de los pantalones de mezclilla nació para guardar un reloj como este.'],
    ['relojlujo', 'joyas', 2500, ['«Rolecs» de Tepito', 'Cronógrafo de licenciado', 'El reloj que no salió en la declaración'],
      'En los anuncios los relojes suelen marcar las 10:10, porque así las manecillas enmarcan la marca.'],
    ['anillo', 'joyas', 2200, ['Anillo de compromiso devuelto', 'Solitario de tres quincenas', 'El anillo de las siete bodas'],
      'El diamante marca 10 de 10 en la escala de dureza de Mohs.'],
    ['collar', 'joyas', 900, ['Perlas de la suegra', 'Collar de perlas de quinceañera', 'El collar por el que se pelearon las tías'],
      'Al frotarlas con los dientes, las perlas auténticas se sienten ligeramente ásperas.'],
    ['amuleto', 'joyas', 3000, ['Ojo de venado del mercado', 'Ojo de venado curado', 'El ojo de venado que parpadea'],
      'El ojo de venado es en realidad una semilla. Se cuelga a los bebés contra el mal de ojo.'],
    ['corona', 'historia', 9000, ['Penacho de festival escolar', 'Penacho de danzante mayor', 'El penacho que no está en Viena'],
      'El llamado penacho de Moctezuma está en un museo de Viena desde hace siglos. México lo ha pedido varias veces.'],
    ['lingotes', 'joyas', 6000, ['Tejos de oro que manchan', 'Tejos de oro', 'El oro que se le cayó a Cortés'],
      'En 1981, una excavación junto a la Alameda de la Ciudad de México sacó un tejo de oro de casi 2 kilos, perdido en la huida de los españoles.'],
    ['moneda', 'historia', 200, ['Centenario de chocolate', 'Centenario de a de veras', 'El centenario del general'],
      'El centenario se acuñó en 1921 por los cien años de la consumación de la Independencia. Lleva 37.5 gramos de oro puro.'],
    ['katana', 'historia', 1500, ['Macuahuitl de utilería', 'Macuahuitl con filo', 'El macuahuitl que asustó al caballo'],
      'El macuahuitl llevaba navajas de obsidiana, un vidrio volcánico que puede cortar más fino que el acero.'],
    ['yelmo', 'historia', 1200, ['Casco de águila de desfile', 'Casco de guerrero águila', 'El casco del águila que no se rajó'],
      'Los guerreros águila y los guerreros jaguar eran la élite del ejército mexica.'],
    ['mapa', 'historia', 800, ['Códice fotocopiado', 'Códice en papel amate', 'El códice con la equis correcta'],
      'Los códices no se hojeaban como libro: se doblaban como biombo, en papel amate o piel de venado.'],
    ['vasija', 'historia', 650, ['Florero tipo talavera', 'Talavera de Puebla', 'La talavera que ya venía bendita'],
      'La talavera tiene denominación de origen, igual que el tequila.'],
    ['faraon', 'historia', 12000, ['Máscara de jade de resina', 'Máscara funeraria maya', 'El rostro del rey de Palenque'],
      'La máscara de jade de Pakal se la robaron del Museo de Antropología en la Navidad de 1985. Apareció en 1989.'],
    ['dragon', 'arte', 3500, ['Alebrije despintado', 'Alebrije de tallador', 'El alebrije que cambia de repisa'],
      'Pedro Linares soñó a los alebrijes mientras estaba enfermo, en 1936. En el sueño, ellos mismos gritaban su nombre.'],
    ['busto', 'arte', 1800, ['Cabeza olmeca de jardín', 'Cabeza olmeca de basalto', 'La cabeza que te sigue con la mirada'],
      'Se conocen 17 cabezas colosales olmecas. La más grande pesa decenas de toneladas.'],
    ['pintura', 'arte', 2000, ['Catrina de fonda', 'Catrina de pintor', 'La Catrina que te guiña el ojo'],
      'José Guadalupe Posada la dibujó sin cuerpo. Diego Rivera la vistió de cuerpo entero en un mural y la hizo famosa como Catrina.'],
    ['guantes', 'deporte', 150, ['Guantes de gimnasio de barrio', 'Guantes de campeonato', 'Los guantes del último asalto'],
      'Los guantes se volvieron norma en el box con las reglas del marqués de Queensberry, de 1867.'],
    ['pelota', 'deporte', 90, ['Balón ponchado del llano', 'Balón del 86', 'El balón que sí entró'],
      'El balón de México 86 fue el primero de un Mundial hecho de material sintético: antes eran de cuero.'],
    ['trofeo', 'deporte', 300, ['Trofeo de segundo lugar', 'Trofeo de liga llanera', 'La copa que nunca hemos ganado'],
      'La copa Jules Rimet fue robada en 1966 y la encontró un perro llamado Pickles.'],
    ['mascara', 'deporte', 120, ['Máscara de afuera de la arena', 'Máscara de función estelar', 'La máscara que nadie pudo quitar'],
      'A El Santo lo enterraron con su máscara puesta, en 1984.'],
    ['maquina', 'retro', 160, ['Máquina de escribir sin eñe', 'Máquina de Santo Domingo', 'La máquina de las cartas de amor ajenas'],
      'En la plaza de Santo Domingo, en la Ciudad de México, los «evangelistas» escriben cartas por encargo.'],
    ['oso', 'rarezas', 60, ['Piñata sin dulces', 'Piñata de siete picos', 'La piñata que nadie ha podido romper'],
      'Los siete picos de la piñata representan los siete pecados capitales. Por eso se le pega con ganas.'],
    ['comics', 'rarezas', 80, ['Historietas de peluquería', 'Historietas en bolsita', 'El número uno que forró un cuaderno'],
      'El papel barato de las historietas se pone amarillo por la lignina de la madera.'],
    ['meteorito', 'rarezas', 2800, ['Piedra que «cayó del cielo»', 'Meteorito de Allende', 'La piedra más vieja que la Tierra'],
      'En 1969 cayó una lluvia de piedras en Allende, Chihuahua. Traían granos más viejos que la Tierra.'],
    ['acordeon', 'musica', 700, ['Acordeón ponchado', 'Acordeón de conjunto norteño', 'El acordeón que hizo bailar al cobrador'],
      'El acordeón llegó al norte de México y al sur de Texas con inmigrantes alemanes y centroeuropeos, en el siglo XIX.'],
    ['rockola', 'musica', 1600, ['Rockola que solo toca una', 'Rockola de cantina', 'La rockola que sabe por quién lloras'],
      'La marca se llama Rock-Ola porque su fundador, David Rockola, de veras se apellidaba así.'],
    ['caracol', 'historia', 500, ['Caracol de recuerdo de Acapulco', 'Caracol de danzante', 'El caracol que despierta a los dioses'],
      'Los caracoles marinos se tocaban como trompeta en Mesoamérica. Los danzantes todavía abren con ellos la ceremonia.'],
    ['vinilo', 'musica', 120, ['Disco rayado', 'Disco de primera edición', 'El disco que nunca salió a la venta'],
      'Un disco de larga duración gira a 33 y un tercio revoluciones por minuto.'],
    ['maracas', 'musica', 70, ['Maracas de fiesta infantil', 'Maracas de sonero', 'Las maracas que nunca perdieron el ritmo'],
      'Las maracas de antes eran guajes secos con semillas adentro.'],
    ['tele', 'retro', 240, ['Tele que se arregla a golpes', 'Tele de bulbos', 'La tele que vio llegar al hombre a la Luna'],
      'El mexicano Guillermo González Camarena patentó en 1940 un sistema de televisión a color. Tenía 23 años.'],
    ['coser', 'retro', 300, ['Máquina de coser atorada', 'Máquina de coser de modista', 'La máquina que cosió tres vestidos para la misma novia'],
      'En la máquina de coser, el ojo de la aguja está en la punta. En la aguja de mano, del otro lado.'],
    ['plancha', 'retro', 90, ['Plancha de tope de puerta', 'Plancha de carbón', 'La plancha que alisó la banda presidencial'],
      'Las planchas de carbón llevaban las brasas adentro: por eso tienen hoyitos.'],
    ['quinque', 'retro', 140, ['Quinqué sin petróleo', 'Quinqué de hacienda', 'El quinqué que alumbra lo que no quieres ver'],
      'El quinqué se llama así por Antoine Quinquet, el boticario que lo puso de moda en París.'],
    ['tren', 'rarezas', 420, ['Trenecito sin vía', 'Tren de hojalata', 'El tren de las 6:15'],
      'El Ferrocarril Mexicano, de la capital a Veracruz, se inauguró completo en enero de 1873.'],
    ['carrito', 'rarezas', 75, ['Carrito sin una llanta', 'Carrito de cuerda', 'El carrito que le ganó al de verdad'],
      'La Carrera Panamericana original se corrió de 1950 a 1954, de una frontera del país a la otra.'],
    ['cucu', 'retro', 320, ['Cucú afónico', 'Cucú de la Selva Negra', 'El cucú que canta verdades'],
      'El «cu-cú» sale de dos fuellecitos que soplan dos silbatos, uno para cada nota.'],
    ['globo', 'historia', 380, ['Globo con países que ya no existen', 'Globo terráqueo de biblioteca', 'El globo que trae marcado el tesoro'],
      'El globo terráqueo más antiguo que se conserva es de 1492 y no trae América: Colón todavía no regresaba.'],
    ['telescopio', 'rarezas', 900, ['Telescopio de azotea', 'Telescopio de capitán', 'El telescopio que vio primero el cometa'],
      'En enero de 1610, Galileo vio con su telescopio cuatro lunas dando vueltas a Júpiter.'],
    ['trompo', 'rarezas', 40, ['Trompo chato', 'Trompo de mezquite', 'El trompo que sigue bailando desde 1940'],
      'Cuando un trompo gira tan parejo que parece quieto, se dice que «se durmió».'],
    ['milagro', 'arte', 350, ['Milagrito de hojalata', 'Corazón de hojalata de Oaxaca', 'El corazón que late los viernes'],
      'Los «milagritos» son figuras de metal que se dejan en el altar para pedir o agradecer un favor.'],
    ['zapatilla', 'rarezas', 1300, ['Zapatilla de acrílico', 'Zapatilla de cristal', 'La zapatilla que no le quedó a nadie'],
      'En la versión de Perrault, de 1697, la zapatilla de Cenicienta ya era de vidrio.'],
    ['huevo', 'joyas', 8000, ['Huevo de bisutería', 'Huevo de joyero', 'El huevo que perdió el zar'],
      'El taller de Fabergé hizo unos cincuenta huevos de Pascua para los zares de Rusia.'],
    ['filigrana', 'joyas', 600, ['Arracadas de alpaca', 'Arracadas de filigrana', 'Las arracadas que llegaron solas a la fiesta'],
      'La filigrana se hace torciendo y soldando hilos finísimos de oro o de plata.'],
    ['obsidiana', 'historia', 800, ['Cuchillo para turista', 'Cuchillo de obsidiana', 'El cuchillo que corta la mala suerte'],
      'La obsidiana es vidrio de volcán: la lava se enfría tan rápido que no alcanza a formar cristales.'],
    ['piedrasol', 'historia', 4000, ['Calendario azteca de yeso', 'Piedra del Sol tallada a mano', 'La piedra que sí trae la fecha exacta'],
      'La Piedra del Sol apareció en 1790 bajo el Zócalo. Pesa alrededor de 24 toneladas.'],
    ['silbato', 'historia', 700, ['Silbato de la muerte de feria', 'Silbato de la muerte de barro', 'El silbato que nadie se atreve a soplar'],
      'En 1999, en Tlatelolco, hallaron un esqueleto con un silbato en forma de calavera en cada mano.'],
    ['espada', 'historia', 1100, ['Espada de obra escolar', 'Espada toledana', 'La espada que se rindió primero'],
      'Cuenta la tradición que el acero de Toledo se templaba con agua del río Tajo.'],
    ['campana', 'historia', 1500, ['Campana rajada de escuela', 'Campana de capilla', 'La campana que se negó a sonar'],
      'La campana que tocó Hidalgo en Dolores está hoy en Palacio Nacional, arriba del balcón principal.'],
    ['silla', 'deporte', 900, ['Silla de montar sin caballo', 'Silla charra piteada', 'La silla que domó a tres generales'],
      'La charrería está en la lista de patrimonio inmaterial de la Unesco desde 2016.'],
    ['molcajete', 'arte', 130, ['Molcajete que suelta arena', 'Molcajete de la abuela', 'El molcajete del primer guacamole'],
      'Un molcajete nuevo se «cura» moliendo arroz y sal, para que la salsa no lleve arenita.'],
    ['rebozo', 'arte', 480, ['Rebozo de mercado', 'Rebozo de bolita', 'El rebozo que cabe por un anillo'],
      'Los rebozos de seda de Santa María del Río son tan finos que pasan por dentro de un anillo.'],
    ['sombrero', 'arte', 520, ['Sombrero de 16 de septiembre', 'Sombrero charro bordado', 'El sombrero que nadie ha llenado'],
      'La palabra sombrero viene de «sombra». El charro la hace para dos personas y un caballo.'],
    ['arbolvida', 'arte', 1200, ['Árbol de la vida despostillado', 'Árbol de la vida de Metepec', 'El árbol de la vida que da flor en mayo'],
      'Los árboles de la vida de Metepec son candeleros de barro. Casi siempre cuentan la historia de Adán y Eva.'],
    ['ajedrez', 'rarezas', 260, ['Ajedrez con un salero de rey', 'Ajedrez de maderas finas', 'El ajedrez que juega solo de noche'],
      '«Jaque mate» viene del persa y quiere decir, más o menos, que el rey ya no tiene salida.'],
    ['muneca', 'arte', 110, ['Muñeca de trapo despeinada', 'Muñeca de Amealco', 'La muñeca que peinó a una reina'],
      'Las muñecas de trapo con listones, como la Lele, las hacen artesanas otomíes de Amealco, Querétaro.'],
    ['botas', 'deporte', 340, ['Botas de dos pies izquierdos', 'Botas de charro', 'Las botas que bailan solas el corrido'],
      'León, Guanajuato, es la capital zapatera de México.'],
    ['patineta', 'deporte', 160, ['Patineta tronada', 'Patineta de concurso', 'La patineta que brincó la fuente'],
      'Las primeras patinetas las armaron surfistas de California que querían surfear en la calle.'],
    ['cinturon', 'deporte', 1400, ['Cinturón de campeón de cartón', 'Cinturón de peso wélter', 'El cinturón que nadie ha podido quitar'],
      'La primera empresa mexicana de lucha libre la fundó Salvador Lutteroth en 1933.'],
    ['album', 'deporte', 100, ['Álbum de puras repetidas', 'Álbum del Mundial, lleno', 'El álbum con la estampa que no existe'],
      'México fue el primer país en recibir partidos de tres Mundiales: 1970, 1986 y 2026.'],
    ['tenis', 'deporte', 220, ['Tenis con historia', 'Tenis de basquetbolista', 'Los tenis que siguen colgados del cable'],
      'Se llaman tenis por el deporte, aunque casi nadie los compre para jugarlo.'],
    ['craneo', 'rarezas', 5000, ['Cráneo de acrílico', 'Cráneo de cristal de roca', 'El cráneo que sabe tu nombre'],
      'Los cráneos de cristal «aztecas» de los museos de Londres y París resultaron del siglo XIX, hechos con herramienta moderna.'],
    ['tequila', 'rarezas', 380, ['Tequila rellenado', 'Tequila de reserva', 'El tequila que firmó la paz'],
      'Solo se puede llamar tequila si viene de Jalisco o de ciertos municipios de otros cuatro estados.'],
    ['baul', 'rarezas', 2200, ['Baúl con cobijas', 'Baúl de monedas', 'El baúl que nadie ha terminado de contar'],
      'El «real de a ocho» que se acuñaba en México corrió por medio mundo. En Estados Unidos fue moneda legal hasta 1857.'],
    ['loteria', 'rarezas', 90, ['Lotería con frijoles', 'Lotería de feria', 'La lotería que se canta sola'],
      'La lotería tiene 54 cartas. El gallo es la número 1.'],
  ].map(([id, cat, base, nombres, dato]) => ({ id, cat, base, nombres, dato }));

  /* Objetos con poder: hay uno de cada uno y casi siempre los trae alguien que no es de este mundo.
     id, clase, nombre, valor (veces la mercancía media de tu local), lo bueno, lo malo, dato real */
  const CLASES = {
    suerte:  { n: 'De la suerte', c: '#1fbf6a', d: 'Solo trae cosas buenas.' },
    hechizo: { n: 'Hechizado',    c: '#8d4dff', d: 'Tiene una magia rara, pero no muerde.' },
    maldito: { n: 'Maldito',      c: '#c8102e', d: 'Da mucho y cobra algo. Una limpia le quita lo malo y la mitad de lo bueno.' },
  };
  const MAGICOS = [
    ['guajolote', 'suerte', 'El guajolote de los huevos de oro', 5, 'Cada 5 días pone un huevo y lo encuentras hecho dinero.', '',
      'Guajolote viene del náhuatl. Es de México: de aquí salió el pavo de todas las cenas de Navidad del mundo.'],
    ['herradura', 'suerte', 'La herradura de San Martín', 4, 'Te da 3 puntos de suerte: cae más gente y mejor mercancía.', '',
      'En muchos negocios se cuelga una herradura con San Martín Caballero para que nunca falte clientela.'],
    ['olla', 'suerte', 'La olla que no se vacía', 4, 'Hay chocolate para todos: los clientes te aguantan 25 % más.', '',
      'El cacao se batía hasta sacarle espuma. También se usaba como moneda.'],
    ['cempasuchil', 'suerte', 'El cempasúchil que no se marchita', 4, 'Cada lunes revive una pieza de tu bodega y mejora tu reputación.', '',
      'Cempasúchil viene del náhuatl: es la flor de los veinte pétalos.'],
    ['sanantonio', 'suerte', 'El San Antonio de cabeza', 4, 'Cada día llega por lo menos un comprador, y paga 6 % más.', '',
      'La costumbre dice que si lo pones de cabeza te consigue pareja. Este consigue clientes.'],
    ['espejo', 'hechizo', 'El espejo que humea', 6, 'En el primer trato del día te enseña hasta dónde llega el cliente.', '',
      'Tezcatlipoca quiere decir «espejo que humea». Los espejos se hacían de obsidiana.'],
    ['gusano', 'hechizo', 'El mezcal del gusano consejero', 5, 'El gusano te avisa si algo es pirata o robado.', '',
      'El gusano del mezcal es, en realidad, la larva de una palomilla que vive en el maguey.'],
    ['tambor', 'hechizo', 'El huéhuetl del colibrí', 5, 'Tus ofertas retumban: los clientes ceden más en cada ronda.', '',
      'El huéhuetl es el tambor que se toca parado. El que se toca acostado se llama teponaztli.'],
    ['joyel', 'hechizo', 'El joyel del viento', 5, 'El aire empuja a la gente a tu puerta: un cliente más al día.', '',
      'El joyel del viento, hecho de un caracol cortado, es la joya que distingue a Ehécatl-Quetzalcóatl.'],
    ['violindiablo', 'maldito', 'El violín de Luzbel', 6, 'Lo que vendes se paga 18 % más.', 'Cada domingo alguien se lleva una pieza de tu bodega.',
      'De Paganini decían que tocaba así porque tenía pacto con el diablo.'],
    ['munecaisla', 'maldito', 'La muñeca que llegó caminando', 4, 'Da tanto miedo que vienen a verla: dos clientes más al día.', 'Cada noche maltrata una de tus piezas.',
      'La Isla de las Muñecas existe: está en los canales de Xochimilco, con cientos de muñecas colgadas.'],
    ['monedanegra', 'maldito', 'La moneda del Charro Negro', 5, 'Cada mañana amanece dinero en la caja.', 'Cada día te mancha un poco la reputación.',
      'Se cuenta que el Charro Negro le ofrece dinero a quien camina solo de noche. Más vale no contarlo.'],
    ['rebozollorona', 'maldito', 'El rebozo de La Llorona', 5, 'Los que venden quieren irse pronto: te lo dejan 14 % más barato.', 'A todos se les acaba antes la paciencia.',
      'Hay quien relaciona a La Llorona con Cihuacóatl, una diosa que gritaba de noche por sus hijos.'],
    ['flauta', 'maldito', 'La flauta de hueso', 6, 'Tu gente trabaja sin descanso: todo queda en un día y nadie cobra sueldo.', 'Algún domingo, uno renuncia del susto.',
      'En Mesoamérica se hacían instrumentos de hueso, como el raspador llamado omichicahuaztli.'],
  ].map(([id, clase, n, valor, bueno, malo, dato]) => ({ id, clase, cat: 'poder', base: 100, valor, nombres: [n, n, n], bueno, malo, dato }));
  /* Lo mismo, en chiquito: a veces una pieza cualquiera trae algo adentro. */
  const PODERES = {
    suerte:  { n: 'Trae suerte', d: 'Mientras la guardes, te da un punto de suerte. Entre varias, hasta 3.' },
    hechizo: { n: 'Está hechizada', d: 'Cambia de lugar sola y a la gente le encanta: la pagan 15 % más.' },
    maldito: { n: 'Está maldita', d: 'Algunas noches hace una maldad. Hay quien la paga al doble por eso mismo.' },
  };

  const DUENOS = [
    'una cantante de palenque que nunca devolvió nada', 'un expresidente que dice que no se acuerda', 'el ganador de catorce concursos de danzón',
    'una espía jubilada en Cuernavaca', 'el mago que sí desapareció, con todo y tanda', 'un torero vegetariano',
    'la primera taquera en cruzar el Atlántico', 'un compadre que ya no es compadre', 'la villana de una telenovela de las nueve',
    'una vidente que no lo vio venir', 'un árbitro muy odiado', 'la campeona mundial de dominó',
    'el tío que se fue por cigarros', 'un mariachi que se quedó dormido en la serenata', 'la suegra de alguien importante',
  ];
  const SUCESOS = [
    'el gran apagón del 85', 'la final que terminó en carnitas asadas', 'el robo del tren de las 6:15',
    'la noche de los tres eclipses', 'el concierto que cerró Insurgentes', 'la inauguración sin inaugurador',
    'el hundimiento de la trajinera «Lupita»', 'la boda de los dos novios', 'la feria del 61', 'el temblor que afinó un piano',
    'los quince años que duraron tres días', 'la posada donde se acabó el ponche',
  ];

  // rasgos de los clientes; los porcentajes los usa el motor
  /* La maña de cada quien. En m está cómo regatea; lo que no diga vale 1 (o 0 en `pronto`):
     abre: qué tan lejos de su límite empieza · cede: cuánto se mueve cuando tú te mueves · solo: cuánto se mueve aunque tú no te muevas (0 = se planta)
     pasito: qué parte del hueco tienes que acercarte para que lo cuente como un paso · piel: cuánto le ofende una oferta mala
     ronda: cuánta paciencia le cuesta cada vuelta · pronto: qué tan fácil dice que sí cuando ya le conviene
     afloja: cuánto se le cae el límite cada vez que te plantas · nube: qué tan seguido acepta, de distraído, algo que no le convenía */
  const RASGOS = {
    codicioso:     { n: 'Codo',            nf: 'Coda',       d: 'Casi no se mueve de su precio.',            tip: 'Usa tu labia o déjalo ir.',            m: { abre: 0.95, cede: 0.42, solo: 0.05, pasito: 0.14, pronto: -0.15 } },
    desesperado:   { n: 'Urgido',          nf: 'Urgida',     d: 'Le urge cerrar hoy mismo.',                 tip: 'Aprieta: va a ceder.',                 m: { abre: 0.85, cede: 1.1, solo: 0.9, pasito: 0.1, piel: 0.45, ronda: 0.9, pronto: 0.1, afloja: 0.035 } },
    competente:    { n: 'Colmilludo',      nf: 'Colmilluda', d: 'Sabe cuánto valen las cosas.',              tip: 'Negocia cerca del precio justo.',      m: { abre: 0.68, cede: 1, solo: 0.05, pasito: 0.12, piel: 1.6, pronto: 0.15 } },
    despistado:    { n: 'En la luna',      d: 'Lanza precios al ahí se va.',               tip: 'Aquí salen los mejores tratos.',       m: { abre: 1, cede: 1.05, solo: 0.6, pasito: 0.08, piel: 0.65, nube: 0.2 } },
    impaciente:    { n: 'Trae prisa',      d: 'Dejó el coche en doble fila.',              tip: 'Empieza cerca y no alargues.',         m: { abre: 0.9, cede: 1.35, solo: 0.3, pasito: 0.16, piel: 1.3, ronda: 2, pronto: 0.35 } },
    platicador:    { n: 'Chismoso',        nf: 'Chismosa',   d: 'Vino a platicar; el trato es pretexto.',    tip: 'Ve poco a poco.',                      m: { abre: 1.15, cede: 0.72, solo: 0.2, pasito: 0.035, piel: 0.8, ronda: 0.42, pronto: -0.1 } },
    coleccionista: { n: 'Coleccionista',   d: 'Sobrevalora todo lo que le gusta.',         tip: 'Véndele; no le compres.',              m: { abre: 1, cede: 0.95, solo: 0.2, pasito: 0.12, piel: 1.1 } },
  };

  const HABILIDADES = {
    carisma:     { n: 'Labia',                d: 'Los clientes aguantan más y ceden más.' },
    competencia: { n: 'Ojo de buen cubero',   d: 'Le atinas mejor a cuánto valen las cosas.' },
    percepcion:  { n: 'Malicia',              d: 'Descubres mañas, piratería, robos y a quien finge.' },
    suerte:      { n: 'Suerte',               d: 'Llega más gente y te toca mejor mercancía.' },
  };

  /* Con quién juegas. Cada quien salió a un abuelo y de ahí saca su ventaja, una vez al día («familia», en motor.js).
     modo y por: a quién le mejora el precio y cuánto. Jugando miles de partidas con el robot quedan parejos; si se mueve, volver a medir con herramientas/pruebas/pareja.py */
  const NIETOS = {
    f: { cara: 'nieta', gesto: 'normal', n: 'La nieta', d: 'Salió a su abuela: nadie le ve la cara.', v: 'Compra mejor: cada día, al primero que le vende algo le saca rebaja.', modo: 'compra', por: 0.9 },
    m: { cara: 'nieto', gesto: 'feliz', n: 'El nieto', d: 'Salió a su abuelo: convence a cualquiera.', v: 'Vende mejor: cada día, al primero que le compra algo le saca un extra.', modo: 'venta', por: 1.08 },
  };

  const EMPLEADOS = {
    dependiente: { n: 'Merolico',          nf: 'Merolica',           hab: 'carisma',     d: 'Le vende hielo a un pingüino. Suma labia: 1 punto por estrella.' },
    analista:    { n: 'Contador',          nf: 'Contadora',          hab: 'competencia', d: 'Le sabe a los números y a las facturas. Suma ojo de buen cubero: 1 punto por estrella.' },
    perfilador:  { n: 'Metiche',           nf: 'Metiche',            hab: 'percepcion',  d: 'Se entera de todo desde la ventana. Suma malicia: 1 punto por estrella.' },
    afortunado:  { n: 'Suertudo',          nf: 'Suertuda',           hab: 'suerte',      d: 'Siempre le toca el niño de la rosca. Suma suerte: 1 punto por estrella.' },
    publicista:  { n: 'Voceador',          nf: 'Voceadora',          d: 'Anda en el carrito del altavoz. Atrae más clientes al día.' },
    experto:     { n: 'Perito',            nf: 'Perita',             d: 'Afina tu cálculo en pleno trato, una vez al día por estrella. En la bodega da el valor exacto.' },
    restaurador: { n: 'Maistro mil usos',  nf: 'Maistra mil usos',   d: 'Con cinta, fe y alambre deja todo de paquete. Con más estrellas tarda menos.' },
    hipnotista:  { n: 'Curandero',         nf: 'Curandera',          d: 'Pasa un huevo y el cliente olvida el regateo. Una vez al día por estrella.' },
    falsificador:{ n: 'Coyote',            nf: 'Coyote',             d: 'Le inventa una historia y papeles a un objeto para subir su precio. Es ilegal.' },
    guardia:     { n: 'Cadenero',          nf: 'Cadenera',           d: 'Nadie pasa con tenis. Ayuda en visitas peligrosas y evita robos.' },
    cazador:     { n: 'Buscatesoros',      nf: 'Buscatesoros',       d: 'Se va de viaje por piezas raras. A veces vuelve con puro queso.' },
  };
  const SUELDOS = [0, 120, 1100, 9000]; // por semana, según estrellas

  /* Cada local estrena una ventaja y conserva las de los anteriores.
     id: con esto pregunta el código, nunca con el número · arte: su dibujo (arte/tienda, y su gato en arte/cosas) · cap: el capítulo que abre
     gente: la zona de quien pasa por ahí, según gente.js (4 es el Tlalocan y 5 la Casa del Sol) · f: música y sonidos · esc: cuánto crece lo que se vende
     calle: afuera hay banqueta · reino: solo se entra invitado, te lo puedes brincar y su ventaja es de quien de veras puso ahí su puesto */
  const TIENDAS = [
    { id: 'puesto',    arte: '0', cap: 1, gente: '0', fama: 0, esc: 1,   calle: true, n: 'Puesto de lámina',    zona: 'El Barrio',       costo: 0,       renta: 110,    inv: 6,  cli: 5, emp: 1,  banda: [80, 1400],         f: 'barrio',     lema: 'Una lona, dos huacales y el gato. Aquí empezó tu abuelo.', v: 'Trato de barrio', vd: 'la gente te aguanta 10 % más' },
    { id: 'esquina',   arte: '1', cap: 1, gente: '0', fama: 1, esc: 1.5, calle: true, n: 'Local de la esquina', zona: 'El Barrio',       costo: 2300,    renta: 280,    inv: 9,  cli: 5, emp: 2,  banda: [180, 4200],        f: 'barrio',     lema: 'Cuatro paredes y un aparador a la calle. Aquí tuvo tu abuelo su negocio grande.', v: 'Aparador', vd: 'los que compran pagan 6 % más' },
    { id: 'metro',     arte: 'metro', cap: 1, gente: '0', fama: 1, esc: 2.1,          n: 'Local del Metro',     zona: 'El Barrio',       costo: 5200,    renta: 460,    inv: 10, cli: 5, emp: 2,  banda: [320, 7400],        f: 'metro',      lema: 'Bajo tierra, con luz de tubo, azulejo y el tren que hace temblar los focos.', v: 'Hora pico', vd: 'cada día alguien con prisa acepta tu primera oferta, si es justa' },
    { id: 'bodega',    arte: '2', cap: 2, gente: '1', fama: 2, esc: 3.1, calle: true, n: 'Bodega 14',           zona: 'Zona Industrial', costo: 11000,   renta: 800,    inv: 12, cli: 6, emp: 3,  banda: [560, 13000],       f: 'industrial', lema: 'Contenedores, montacargas y lugar para chacharear en serio.', v: 'Taller propio', vd: 'restaurar cuesta la mitad y tarda un día menos' },
    { id: 'nave',      arte: '3', cap: 2, gente: '1', fama: 3, esc: 6,   calle: true, n: 'Nave remodelada',     zona: 'Zona Industrial', costo: 27000,   renta: 2100,   inv: 15, cli: 6, emp: 4,  banda: [1250, 32000],      f: 'industrial', lema: 'Ladrillo, neón y un mural que sale en todas las fotos.', v: 'Galería', vd: 'el arte y la música se venden 12 % más caros' },
    { id: 'canal',     arte: 'canal', cap: 2, gente: '1', fama: 3, esc: 9.5,          n: 'La trajinera',        zona: 'Los Canales',     costo: 75000,   renta: 4300,   inv: 16, cli: 6, emp: 4,  banda: [2600, 66000],      f: 'canal',      lema: 'Tu puesto flota: arco de flores con tu nombre, neblina y clientes que llegan en canoa.', v: 'Escoges canal', vd: 'cada mañana decides: donde más venden, donde más compran o donde sale lo raro' },
    { id: 'portal',    arte: '4', cap: 3, gente: '2', fama: 4, esc: 16,  calle: true, n: 'Portal de la plaza',  zona: 'Pueblo Mágico',   costo: 210000,  renta: 9000,   inv: 18, cli: 6, emp: 5,  banda: [5200, 130000],     f: 'artistico',  lema: 'Frente al kiosco, con globos, campanas y turistas de cámara al cuello.', v: 'Turistas', vd: 'por lo Raro o mejor pagan 12 % más' },
    { id: 'casona',    arte: '5', cap: 3, gente: '2', fama: 5, esc: 26,  calle: true, n: 'Casona colonial',     zona: 'Pueblo Mágico',   costo: 560000,  renta: 18000,  inv: 22, cli: 7, emp: 6,  banda: [9500, 240000],     f: 'casona',     lema: 'Patio con fuente, candelabros y una bóveda de virrey.', v: 'Bóveda', vd: 'nadie te roba de noche y los empeños dejan 40 %' },
    { id: 'tlalocan',  arte: 'tlalocan', cap: 3, gente: '4', fama: 5, esc: 45, reino: true, n: 'El Tlalocan',  zona: 'El reino del agua', costo: 1350000, renta: 38000, inv: 24, cli: 7, emp: 7, banda: [17000, 420000],    f: 'tlalocan',   lema: 'Selva, jade y agua. Nunca deja de llover y a nadie se le ocurre traer paraguas.', v: 'Que escampe', vd: 'el que se enoja no se va: espera a que escampe y te da otra oportunidad' },
    { id: 'piso30',    arte: '6', cap: 4, gente: '3', fama: 6, esc: 78,               n: 'Piso 30',             zona: 'La Torre',        costo: 3000000, renta: 76000,  inv: 26, cli: 7, emp: 8,  banda: [32000, 800000],    f: 'torre',      lema: 'La ciudad a tus pies y las monarcas pasando por la ventana.', v: 'Subasta privada', vd: 'hay más subastas y no pagas comisión' },
    { id: 'penthouse', arte: '7', cap: 4, gente: '3', fama: 7, esc: 130,              n: 'Penthouse con alberca', zona: 'La Torre',      costo: 5500000, renta: 130000, inv: 30, cli: 8, emp: 10, banda: [58000, 1450000],   f: 'torre',      lema: 'Alberca, volcán al atardecer y un jaguar de oro que te mira feo.', v: 'Altar en las alturas', vd: 'los dioses te visitan el doble y salen más piezas legendarias' },
    { id: 'sol',       arte: 'sol', cap: 4, gente: '5', fama: 7, esc: 180, reino: true, n: 'La Casa del Sol',   zona: 'Arriba del último piso', costo: 8500000, renta: 200000, inv: 32, cli: 8, emp: 10, banda: [90000, 2200000], f: 'sol',   lema: 'Siempre es mediodía. Los guerreros llegan hechos colibríes y no dejan propina.', v: 'A plena luz', vd: 'se nota luego luego si una pieza es falsa' },
  ];
  /** Los ocho locales que había antes de la versión 4: en qué número quedó cada uno y cuánto costaba. */
  const LOCALES_V3 = [[0, 0], [1, 2600], [3, 10000], [4, 36000], [6, 140000], [7, 620000], [9, 2700000], [10, 10000000]];
  /** Los tres canales de la trajinera. ven: qué tanto llegan a comprarte · raro: cuánto sube lo raro · gente: clientes de más o de menos. */
  const CANALES = {
    venden: { n: 'Más venden',   d: 'Casi todos llegan a venderte algo.', ven: 0.45 },
    compran: { n: 'Más compran',  d: 'Casi todos llegan a comprarte.', ven: 1.7 },
    raro:    { n: 'Sale lo raro', d: 'Llega uno menos, pero traen mejores piezas.', ven: 0.9, raro: 1.6, gente: -1 },
  };

  const FAMA = ['Chal[án|ana]', 'Aprendiz', 'Marchant[e|a]', 'Regateador[|a]', 'Colmillud[o|a]', 'Gran Colmillud[o|a]', 'Leyenda del barrio'];
  const FAMA_MIN = [0, 4, 9, 14, 20, 27, 34];
  const TOPE_PRESTAMO = [1500, 5000, 20000, 70000, 250000, 800000, 2500000];

  const REPUTACION = [
    [-60, 'Rata de dos patas'], [-30, 'Transa'], [-8, 'Medio chuec[o|a]'], [12, 'Ni fu ni fa'], [35, 'Buena onda'], [65, 'De palabra'], [101, '[Santo patrono|Santa patrona]'],
  ];

  /* Lo que cambia con la dificultad.
     mos, la gente del mostrador: ojo (cuánto se equivoca al calcular) · abre (qué tan lejos de su límite empieza) · cede (cuánto se mueve) · solo (qué tanto se mueve aunque repitas tu oferta)
          pac (paciencia) · pronto (qué tan fácil dice que sí) · finge (qué tan seguido un codo o un colmilludo se guarda que ya casi) · nariz (qué tan seguido un colmilludo reconoce una pirata en tu vitrina) · pirata (cuánta pirata te traen)
     sub, los que pujan: ojo · lim (hasta dónde llegan) · calma (qué tanto aguantan un salto) · finge · pica (te encarecen una pieza que ya no querían) · pique (qué tan seguido se pica el que va con todo si le saltas) · aguante (cuánto esperan si les pides más) · nariz · suelta (cuánto suben solos en tus ventas)
     riv, Renata: ritmo (con cuánta gente empieza) · sube (cuánto aprende si le ganas) · baja (cuánto se cansa si gana)
     plaza: qué tan rápido gritan «¡buenas!» en la lotería · parca: qué tan caro te sale cada reclamo de la Muerte */
  const DIFICULTADES = {
    facil:   { n: 'Fácil',   d: 'Más lana al inicio y clientes dejados.',     efectivo: 2500, margen: 0.93, gastos: 0.75, plaza: 0.7, parca: 0.8,
      mos: { ojo: 1.3, abre: 0.88, cede: 1.15, solo: 0.1, pac: 1.15, pronto: 0.1, finge: 0, nariz: 0.35, pirata: 0.75 },
      sub: { ojo: 1.5, lim: 0.92, calma: 0.6, finge: 0,    pica: 0,    pique: 0.2,  aguante: 1.5, nariz: 0.35, suelta: 0.88 }, riv: { ritmo: 0.85, sube: 0.05, baja: 0.1 } },
    normal:  { n: 'Normal',  d: 'Como la vida: a ratos sí, a ratos no.',                 efectivo: 1500, margen: 1.00, gastos: 1.00, plaza: 1, parca: 1,
      mos: { ojo: 1, abre: 1, cede: 1, solo: 0, pac: 1, pronto: 0, finge: 0.25, nariz: 0.55, pirata: 1 },
      sub: { ojo: 1,   lim: 1,    calma: 1,   finge: 0.35, pica: 0.15, pique: 0.4,  aguante: 1,   nariz: 0.6,  suelta: 0.80 }, riv: { ritmo: 0.92, sube: 0.07, baja: 0.08 } },
    dificil: { n: 'Difícil', d: 'Poca lana, renta alta y puro gandalla.',     efectivo: 900,  margen: 1.04, gastos: 1.30, plaza: 1.3, parca: 1.2,
      mos: { ojo: 0.65, abre: 1.12, cede: 0.85, solo: -0.1, pac: 0.9, pronto: -0.08, finge: 0.6, nariz: 0.75, pirata: 1.25 },
      sub: { ojo: 0.6, lim: 1.08, calma: 1.4, finge: 0.6,  pica: 0.4,  pique: 0.5,  aguante: 0.75, nariz: 0.85, suelta: 0.76 }, riv: { ritmo: 1, sube: 0.09, baja: 0.065 } },
  };

  const INVERSIONES = {
    bajo:  { n: 'Riesgo bajo',  d: 'Entre −2 % y +8 %',    r: [-0.02, 0.08] },
    medio: { n: 'Riesgo medio', d: 'Entre −15 % y +28 %',  r: [-0.15, 0.28] },
    alto:  { n: 'Riesgo alto',  d: 'Entre −60 % y +100 %', r: [-0.60, 1.00] },
  };

  const LUJOS = [
    { id: 'hamaca',    n: 'Hamaca yucateca',          costo: 3000,     d: 'Para descansar entre regaño y regaño.' },
    { id: 'vocho',     n: 'Vocho con estéreo',        costo: 18000,    d: 'Prende a la primera, si va de bajada.' },
    { id: 'casa',      n: 'Casa con patio y asador',  costo: 160000,   d: 'Ya tienes parientes que no conocías.' },
    { id: 'lancha',    n: 'Trajinera de puro paseo', costo: 900000,  d: 'Aquí no se trabaja: trae mariachi, mesa larga y chelas aparte.' },
    { id: 'hacienda',  n: 'Hacienda',                 costo: 4000000,  d: 'Incluye agaves y un fantasma muy educado.' },
    { id: 'helicoptero', n: 'Helicóptero',            costo: 12000000, d: 'Para brincarte el Periférico y aun así llegar tarde.' },
  ];

  // noticias que mueven el mercado: [titular, bajada, categoría, multiplicador, días]
  const NOTICIAS = [
    ['¡Le lleva serenata y le contesta el papá!', 'El barrio entero quiere instrumentos: se dispara la música.', 'musica', 1.35, 3],
    ['¡Truena la banda por quién paga el taxi!', 'Los integrantes rematan hasta los atriles.', 'musica', 0.75, 2],
    ['¡Lo viejo ya es más nuevo que lo nuevo!', 'Chavos hacen fila por teléfonos que no caben en la bolsa.', 'retro', 1.4, 3],
    ['¡Abuela limpia la casa y tira la nostalgia!', 'Aparece tanto cachivache que baja lo retro.', 'retro', 0.75, 2],
    ['¡Más novios que salones!', 'Temporada de bodas. Suben las joyas y las crudas.', 'joyas', 1.3, 3],
    ['¡Era puro cobre!', 'Cae banda del «oro» que se oxida con la mirada. La gente ya no confía en las joyas.', 'joyas', 0.8, 2],
    ['¡Cavan para el Metro y sale otra pirámide!', 'Todos quieren su cachito de historia.', 'historia', 1.35, 3],
    ['¡Arqueólogo confunde florero con dios!', 'Cae la confianza en las antigüedades.', 'historia', 0.78, 2],
    ['¡Señora paga millones por un garabato!', 'Ahora todo mundo quiere colgar algo en la sala.', 'arte', 1.4, 3],
    ['¡«Eso lo hace mi sobrino»!', 'La frase de un crítico hunde las galerías.', 'arte', 0.75, 2],
    ['¡Ganó la Selección y nadie sabe cómo!', 'El Ángel, a reventar. Se vende todo lo que huela a deporte.', 'deporte', 1.45, 3],
    ['¡No era penal!', 'La afición guarda luto, y también la cartera.', 'deporte', 0.75, 2],
    ['¡Cae algo del cielo y lo venden por kilo!', 'Las rarezas están de moda.', 'rarezas', 1.45, 3],
    ['¡Ovni era un globo de Cantoya!', 'Baja el interés por las cosas inexplicables.', 'rarezas', 0.78, 2],
    ['¡Desaparece vaca, aparece licenciado!', 'Todo mundo quiere algo raro que poner en la repisa.', 'rarezas', 1.35, 3],
    ['¡Sonidero pone a bailar a la patrulla!', 'Se agotan los aparatos de sonido y los saludos.', 'musica', 1.3, 3],
    ['¡Sale el molcajete en película de Oscar!', 'De pronto, toda cocina quiere arte popular.', 'arte', 1.35, 3],
    ['¡Se va la luz tres días!', 'Suben los quinqués, los radios de pilas y las visitas familiares.', 'retro', 1.35, 3],
    ['¡Encuentran códice en caja de zapatos!', 'Medio país está revisando su clóset. Sube lo antiguo.', 'historia', 1.3, 3],
    ['¡Santo se voltea solo en la repisa!', 'Los objetos con poder andan cotizadísimos.', 'poder', 1.4, 3],
    ['¡Bruja declara impuestos!', 'La magia pierde su encanto. Bajan los objetos con poder.', 'poder', 0.8, 2],
  ];
  // [titular, bajada, quién sale en la foto, gesto]
  const RELLENO = [
    ['Maximiliano, el chihuahua, quiere ser vocal de la colonia', 'Promete menos ruido y más croquetas. Pupé lo carga en los mítines.', 'fifi', 'feliz'],
    ['Bache cumple diez años y le parten pastel', 'El Maistro Cuchara dio unas palabras. Un coche no lo vio.', 'albanil', 'feliz'],
    ['Paloma roba torta de tamal en hora pico', 'El comandante Barraza sigue las migajas.', 'policia', 'piensa'],
    ['Doña Petra gana maratón sin querer', 'Nadie la alcanzó; ella solo iba a la otra esquina.', 'tamalera', 'feliz'],
    ['Se suspende la junta de vecinos por falta de chisme', 'Doña Tuper asegura que ella trae para tres juntas.', 'vecina', 'piensa'],
    ['Roban letrero de «prohibido robar»', 'El caso avanza en círculos.', 'policia', 'enojo'],
    ['Doña Chelo gana torneo de vencidas', 'Dedica el triunfo a su chancla.', 'abuela', 'enojo'],
    ['«Ahorita» ya mide cuatro horas y media', 'Don Segundo Minuto pide que se respete la unidad.', 'relojero', 'piensa'],
    ['El Franelas aparta lugar para el 2040', 'Usó dos cubetas y una silla.', 'vieneviene', 'feliz'],
    ['El Güero dice «ya casi llego» desde la regadera', 'Lo esperan desde el martes.', 'nervioso', 'normal'],
    ['Se acaba el pan en velorio; el difunto, molesto', 'Catalina Huesos ya encargó otra charola.', 'catrina', 'enojo'],
    ['Pronóstico: calor, granizo y vuelta al calor', 'Don Chuy recomienda llevar suéter. Y sombrero. Y remo.', 'campesino', 'piensa'],
    ['El Milagros ataja un penal… del equipo de al lado', 'El árbitro lo felicitó y luego lo expulsó.', 'portero', 'feliz'],
    ['Sonido Guajolotrón saluda a toda la colonia, casa por casa', 'Terminó el jueves. Faltó la señora del 14.', 'sonidero', 'feliz'],
    ['El Lic. Promesas inaugura un letrero que dice «Próximamente»', 'Ya tiene dos patrocinadores y cero obra.', 'candidato', 'feliz'],
    ['Kid Nocaut pierde contra una puerta', 'Pide la revancha. La puerta no ha declarado.', 'boxeador', 'piensa'],
    ['Miss Regla encuentra tres faltas en este periódico', 'Exige que se publiqen.', 'maestra', 'enojo'],
    ['Tachuelita se ríe por primera vez en años', 'Le contaron el precio del aguacate.', 'payaso', 'normal'],
    ['Al Gran Fiascini se le pierde su propia función', 'El público asegura que fue su mejor truco.', 'mago', 'piensa'],
    ['El Volador de Papantla pide pasillo en el avión', 'Dice que la ventana le da vértigo.', 'volador', 'normal'],
    ['Don Momio cumple años y no se le notan', 'Los festejó acostado, como siempre.', 'momia', 'feliz'],
    ['Chef Mole usa el ingrediente treinta y tres', 'La policía de la cocina ya investiga.', 'chef', 'piensa'],
    ['La Viuda de Plata busca marido', 'Requisito: saber caer.', 'luchadora', 'feliz'],
    ['Brayan entrega una pizza en otro estado', 'La app decía «a cinco minutos».', 'repartidor', 'normal'],
    ['El Necro de Neza gana concurso de gelatinas', 'La de mosaico, NEGRA COMO SU ALMA, arrasó.', 'metalero', 'enojo'],
    ['Silvano, el mimo, da conferencia de prensa', 'No declaró nada, pero se le entendió todo.', 'mimo', 'piensa'],
    ['El Grasitas lustra la estatua de la plaza', 'Ahora brilla tanto que nadie sabe quién es.', 'bolero', 'feliz'],
    ['Don Conchas saca una concha sin azúcar', 'Hubo marcha, pancartas y un minuto de silencio.', 'panadero', 'enojo'],
    ['Doña Melipona pierde una abeja y pega carteles', 'Contesta por «Güera». Se ofrece recompensa en miel.', 'apicultora', 'piensa'],
    ['El Afilador silba y salen tres divorcios', 'Él insiste en que solo venía por los cuchillos.', 'afilador', 'normal'],
    ['Sor Presa bendice el charco de la esquina', 'Ya ascendió a pila. Se aceptan monedas.', 'monja', 'feliz'],
    ['El padre Limosnas estrena alcancía con terminal', 'Acepta tarjeta, pero no a meses sin pecado.', 'cura', 'piensa'],
    ['Iker Tokens paga los tacos con el futuro', 'Don Trompo le sirvió dos de suadero virtual.', 'cripto', 'piensa'],
    ['Rata Digital hackea el semáforo', 'Lleva dos horas en morado. Nadie se atreve a pasar.', 'hacker', 'normal'],
    ['El Vate Melancolías recita en el Metro', 'Le dieron el asiento con tal de que parara.', 'poeta', 'piensa'],
    ['Doña Azucena vende flores que regañan', 'Si no las riegas, te voltean la cara.', 'marchanta', 'feliz'],
    ['Relámpago Negro pide que lo llamen por su nombre', 'Dice que es Relámpago.', 'luchador', 'normal'],
    ['El Rey Billete graba video en la tortillería', 'Le pidieron que se formara. Se formó.', 'estrella', 'enojo'],
    ['Siríame gana la carrera y regresa por los demás', 'De paso les cargó las cosas.', 'corredora', 'feliz'],
    ['Pupé de las Lomas descubre el transporte público', 'Lo describió como «un elevador acostado».', 'fifi', 'piensa'],
    ['El Ruletero encuentra un atajo', 'Tarda lo doble, pero se siente rápido.', 'taxista', 'feliz'],
    ['Tata Keri baila cuatro horas y pide otra', 'Los de treinta años siguen en el suelo.', 'viejito', 'feliz'],
    ['El Buzo de Zihua inspecciona la fuente del parque', 'Halló tres pesos, un zapato y paz interior.', 'buzo', 'piensa'],
    ['Doña Espadín da una cata con los ojos cerrados', 'Al tercer vaso ya nadie los podía abrir.', 'mezcalera', 'feliz'],
    ['El Filetes se hace vegetariano por un martes', '«Fue el martes más largo de mi vida», declaró.', 'carnicero', 'normal'],
    ['La Kimmy reseña el agua de la llave', 'Tres estrellas: «tiene personalidad».', 'influencer', 'piensa'],
    ['El comandante Barraza resuelve un caso dormido', 'El dormido era él. El caso se resolvió solo.', 'policia', 'normal'],
    ['A Don Gas se lo llevan los globos', 'Lo bajaron con una escoba y un taco.', 'globero', 'feliz'],
    ['Osito Mendoza adopta un gatito', 'Ya trae chamarra de cuero y muy mala actitud.', 'motociclista', 'feliz'],
    ['Don Huachinango vende brisa de mar embotellada', 'Al destaparla, regaña en jarocho.', 'jarocho', 'feliz'],
    ['Juan Plata lleva serenata al balcón equivocado', 'Ya tiene novia nueva y un perro.', 'mariachi', 'feliz'],
    ['El Maistro Cuchara termina una obra a tiempo', 'Los peritos investigan qué salió mal.', 'albanil', 'normal'],
    ['Doña Cata predice el pasado con gran exactitud', 'Para el futuro, favor de sacar cita.', 'bruja', 'piensa'],
    ['El Pachuco Pantera estrena sombrero con segundo piso', 'La pluma ya necesita permiso de construcción.', 'pachuco', 'feliz'],
    ['El Tubas ensaya en su casa', 'Se reportan vidrios flojos hasta la otra colonia.', 'tubas', 'feliz'],
    ['Valentina Lupa le halla un defecto a un diamante', 'El diamante pidió una segunda opinión.', 'coleccionista', 'piensa'],
    ['Míster Brad pide de la salsa que no pica', 'Le dijeron que era esa. No era.', 'turista', 'enojo'],
    ['El Chinelo de Yautepec brinca y se atora en un cable', 'Siguió bailando. Hubo que cobrar boleto.', 'chinelo', 'feliz'],
    ['La Generala Cananas pone a marchar a la primaria', 'Al recreo ya salen por batallones.', 'adelita', 'enojo'],
    ['El Santa de la Alameda se queja del calor', 'Trabaja en bermudas, pero la barba no se la quita.', 'santa', 'piensa'],
    ['La Dra. Jeringa le receta reposo al reloj de la plaza', 'Llevaba tres años sin dar una.', 'doctora', 'piensa'],
    ['El Fierros compra la campana de la escuela', 'Nadie ha podido salir desde el lunes.', 'ropavejero', 'feliz'],
    ['Don Escobedo barre un secreto y no dice cuál', 'Doña Tuper no ha podido dormir.', 'barrendero', 'normal'],
    ['El Tecuán asusta a un turista y le piden otra función', 'Cobró doble. El tigre también paga renta.', 'tecuan', 'feliz'],
    ['El Pecas rompe otro vidrio y culpa al viento', 'El viento presentó testigos.', 'chamaco', 'normal'],
    ['El Godínez pasa sus vacaciones en la oficina', 'Dice que es por el aire acondicionado.', 'godin', 'feliz'],
    ['Na Rosalía vacía el mercado de un solo grito', 'Nada más avisaba que ya estaba la comida.', 'tehuana', 'feliz'],
    ['Don Cilindro estrena melodía', 'Es la misma, pero ahora con sentimiento.', 'organillero', 'feliz'],
  ];

  const PREGUNTAS = [
    ['¿Qué representan los siete picos de la piñata?', ['Los siete pecados capitales', 'Los siete días de fiesta', 'Los siete tíos borrachos'], 0],
    ['¿Quién soñó a los alebrijes estando enfermo?', ['Pedro Linares', 'Diego Rivera', 'José Guadalupe Posada'], 0],
    ['¿En qué ciudad está el penacho de Moctezuma?', ['Viena', 'Madrid', 'Londres'], 0],
    ['¿Qué festejaba el primer centenario de oro, en 1921?', ['La consumación de la Independencia', 'La fundación del Banco de México', 'El fin de la Revolución'], 0],
    ['¿Cuántas cabezas colosales olmecas se conocen?', ['17', '4', '52'], 0],
    ['¿Qué es en realidad un ojo de venado?', ['Una semilla', 'Una piedra pulida', 'Un botón antiguo'], 0],
    ['¿De qué eran las navajas del macuahuitl?', ['De obsidiana', 'De cobre', 'De hueso'], 0],
    ['¿Qué animal encontró la copa Jules Rimet robada en 1966?', ['Un perro', 'Un gato', 'Un perico'], 0],
    ['¿Qué instrumento no llevaban los primeros mariachis?', ['Trompeta', 'Violín', 'Guitarra'], 0],
    ['¿Cómo se reconoce una perla auténtica?', ['Se siente áspera en los dientes', 'Flota en el agua', 'Brilla en la oscuridad'], 0],
    ['¿Cuántas cartas tiene la lotería?', ['54', '40', '99'], 0],
    ['¿Qué quiere decir Tezcatlipoca?', ['Espejo que humea', 'Señor de los muertos', 'Serpiente con plumas'], 0],
    ['¿Quién patentó en México un sistema de televisión a color?', ['Guillermo González Camarena', 'Pedro Infante', 'Porfirio Díaz'], 0],
    ['¿Dónde apareció la Piedra del Sol?', ['Bajo el Zócalo', 'En Teotihuacán', 'En un barco hundido'], 0],
    ['¿Cómo se cura un molcajete?', ['Moliendo arroz y sal', 'Con tequila y paciencia', 'Hirviéndolo en leche'], 0],
    ['¿Qué es el gusano del mezcal?', ['La larva de una palomilla', 'Una lombriz', 'Una raíz del maguey'], 0],
    ['¿Qué tambor se toca parado?', ['El huéhuetl', 'El teponaztli', 'La tarola'], 0],
  ];

  const LOGROS = [
    ['primera_venta', 'Ya se armó', 'Vende tu primer objeto.'],
    ['ganga', 'Colmillo de leche', 'Compra algo a menos de la mitad de su valor.'],
    ['ganga5', 'Colmillo afilado', 'Consigue 25 gangas.'],
    ['doble', 'El doble o nada', 'Vende algo al doble de lo que te costó.'],
    ['x10', 'Le echaste crema a tus tacos', 'Vende algo a diez veces lo que te costó.'],
    ['semana', 'Sobreviviste la quincena', 'Paga tu primera semana de gastos.'],
    ['mes', 'Un mes sin tronar', 'Llega al día 28.'],
    ['ventas50', 'Pásele, pásele', 'Vende 50 objetos.'],
    ['ventas200', 'Leyenda del tianguis', 'Vende 200 objetos.'],
    ['epico', 'Pieza de museo', 'Ten un objeto épico.'],
    ['legendario', 'De esto se habla', 'Ten un objeto legendario.'],
    ['mitico', 'Imposible, pero cierto', 'Ten un objeto mítico.'],
    ['falso', 'A mí no me engañas', 'Descubre 10 piezas piratas antes de comprarlas.'],
    ['replica', 'Pirata, pero honrad[o|a]', 'Convierte un falso en réplica declarada.'],
    ['empeno', '[Tío|Tía] prestamista', 'Cobra 5 empeños.'],
    ['hipnosis', 'Limpia con huevo', 'Pídele una limpia a tu curandero.'],
    ['equipo', 'Ya somos banda', 'Ten 4 empleados al mismo tiempo.'],
    ['subasta', 'A la una, a las dos…', 'Gana una subasta.'],
    ['industrial', 'Olor a aceite', 'Múdate a la Zona Industrial.'],
    ['canales', 'Con todo y mariachi', 'Pon tu puesto en una trajinera.'],
    ['artistico', 'Turista en tu tierra', 'Múdate al Pueblo Mágico.'],
    ['tlalocan', 'Llueva o truene', 'Pon tu puesto en el Tlalocan.', 3],
    ['torre', 'Ya eres gente bonita', 'Múdate a La Torre.'],
    ['sol', 'Más arriba no hay', 'Pon tu puesto en la Casa del Sol.', 4],
    ['respetable', '[Santo patrono|Santa patrona]', 'Llega a la mejor reputación.'],
    ['criminal', 'Rata de dos patas', 'Llega a la peor reputación.'],
    ['millon', 'Primer millón', 'Alcanza un patrimonio de $1,000,000.'],
    ['catalogo', '¡Lotería!', 'Descubre todos los tipos de objeto.'],
    ['amigo', 'Ya es compadre', 'Lleva a un cliente a la mejor relación.'],
    ['reliquia', 'El Colmillo de Oro', 'Reúne los cuatro fragmentos.'],
    ['hallazgo', 'No sabía lo que traía', 'Compra un hallazgo: algo rarísimo a precio de chácharas.'],
    ['poder', 'Esto se mueve solo', 'Ten un objeto con poder.'],
    ['poder5', 'Ya parece altar', 'Ten 5 objetos con poder al mismo tiempo.'],
    ['limpia', 'Con ruda y con huevo', 'Quítale la maldición a un objeto.'],
    ['favor', 'Con los de arriba', 'Gánate el favor de un dios.', 3],
    ['favor7', '[Compadre|Comadre] de los dioses', 'Junta 7 favores.', 3],
    ['gente40', 'Todo el barrio', 'Conoce a 40 personas.'],
    ['gente', 'Hasta el gato te saluda', 'Conoce a toda la clientela.'],
    ['fortuna', 'Con Colmillo', 'Junta los $25,000,000 del pagaré.', 2],
    ['fin', 'De ida y vuelta', 'Baja al Mictlán.', 4],
    ['barrio', 'El barrio no se empeña', 'Rompe el pagaré de tu abuelo.', 2],
    ['boleta', 'Perdón por la tardanza', 'Devuelve una de las siete boletas.'],
    ['boletas7', 'Cuentas claras', 'Devuelve las siete boletas.'],
    ['apagon', 'La noche del apagón', 'Descubre qué pasó de verdad aquella noche.', 2],
    ['mesa', 'Siempre cabe otra silla', 'Dale a la Muerte un lugar en la mesa.', 5],
    ['encargo10', 'Se lo consigo, jef[e|a]', 'Entrega 10 encargos.'],
    ['sala', 'Favor de no recargarse', 'Llena una sala de la vitrina.'],
    ['salas8', 'Museo de barrio', 'Llena las ocho salas de la vitrina.'],
    ['estilo', 'Quedó de revista', 'Completa un estilo en tu local.'],
    ['banqueta', 'Que barra ella', 'Gánale 5 semanas a Renata.'],
    ['socios', 'Colmillo y Garra', 'Haz las paces con los de enfrente.', 3],
    ['volado10', 'Águila o sol', 'Gana 10 volados.'],
    ['loteria3', '¡Buenas!', 'Gana 3 veces la lotería de la plaza.'],
    ['fiestas8', 'De fiesta en fiesta', 'Vive 8 fiestas del barrio.'],
  ].map(([id, n, d, cap = 1]) => ({ id, n, d, cap }));   // cap: hasta ese capítulo se dice qué hay que hacer; antes solo se ve que es secreto (5: hasta lograrlo)

  const REGLAS = {
    meta: 25000000,       // patrimonio para ganar por fortuna
    ultimoDia: 168,       // 24 semanas
    diasSemana: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    maxHab: 9,
    semanasPrestamo: 5, interes: 0.25,
    semanasInversion: 3,
    interesEmpeno: 0.25,
    comisionSubasta: 0.10, topeCompra: 0.64, topeVenta: 1.0, duda: 0.68, salto: 2,
    rareza: [43, 29, 19, 7, 1.7, 0.3],       // de cien clientes que venden, cuántos traen cada rareza
    racha: [9, 30, 95],                      // a los tantos sin ver Raro, Épico o Legendario, el siguiente lo trae
    venta: 1.05, compra: 0.61,               // lo que un cliente normal paga y acepta, contra lo que cree que vale
    hallazgo: 0.52, pHallazgo: [0, 0, 0.15, 0.46, 0.7, 0.88],   // quien no sabe lo que trae (nunca un Colmilludo): cuánto cree que vale y qué tan seguido pasa
    recuperaTienda: 0.6,  // lo que te devuelven del local anterior
  };

  return { RAREZAS, ESTADOS, CATS, TIPOS, MAGICOS, CLASES, PODERES, DUENOS, SUCESOS, RASGOS, HABILIDADES, NIETOS, EMPLEADOS, SUELDOS, TIENDAS, LOCALES_V3, CANALES, FAMA, FAMA_MIN,
    TOPE_PRESTAMO, REPUTACION, DIFICULTADES, INVERSIONES, LUJOS, NOTICIAS, RELLENO, PREGUNTAS, LOGROS, REGLAS,
    TIPO: Object.fromEntries([...TIPOS, ...MAGICOS].map(t => [t.id, t])) };
})();
