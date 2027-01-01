/* Con Colmillo: los locales, el Mictlán y la portada. Los escenarios se esculpieron en herramientas/tallado; aquí se les pone vida. */
globalThis.TIENDA = (() => {
  const P = globalThis.PERSONAJES;
  // focos y flamas: x, y en el escenario, tamaño del resplandor y color
  const luces = (l, cls = 'flama') => l.map(([x, y, r, c], i) => `<i class="${cls}" style="left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;${c ? `--c:${c};` : ''}animation-delay:-${(i * .73) % 3}s"></i>`).join('');
  const regados = (cls, n, y0, y1, dur) => Array.from({ length: n }, (_, i) => `<i class="${cls}" style="left:${(i * 137 + 40) % 1376}px;top:${y0 + (i * 89) % (y1 - y0)}px;animation-delay:-${((i * 1.9) % dur).toFixed(1)}s;animation-duration:${dur + i % 5}s"></i>`).join('');
  const lluvia = n => Array.from({ length: n }, (_, i) => `<i class="gota" style="left:${(i * 211 + 30) % 1400}px;top:${-90 + (i * 167) % 560}px;--l:${26 + i * 7 % 34}px;animation-duration:${(.62 + i % 7 * .06).toFixed(2)}s;animation-delay:-${(i * .37 % 1).toFixed(2)}s"></i>`).join('');
  const polvo = n => regados('mota', n, 140, 560, 12);
  const petalos = (n, cls = '') => Array.from({ length: n }, (_, i) => `<i class="petalo ${cls}" style="left:${(i * 197) % 1376}px;animation-delay:-${(i * 2.3) % 13}s;animation-duration:${10 + i % 5}s"></i>`).join('');
  const monarcas = l => l.map(([y, d, r], i) => `<i class="monarca" style="top:${y}px;animation-duration:${d}s;animation-delay:-${r}s;--k:${.7 + i % 3 * .22}"><b></b><b></b></i>`).join('');
  const lienzo = f => `<img class="lienzo" src="arte/${f}.webp" alt="" decoding="sync" draggable="false">`;
  const TIRA = [[43, 89], [113, 110], [183, 123], [254, 129], [324, 128], [393, 119], [461, 100], [602, 118], [671, 128], [741, 129], [811, 123], [881, 110], [1020, 109], [1089, 123], [1159, 129], [1230, 128], [1300, 118], [1369, 100]];
  const FRIO = 'rgba(120,190,255,.4)', NEON = 'rgba(255,70,170,.42)', TUBO = 'rgba(214,255,240,.34)';
  /** Algo que pasa por atrás y solo se ve por un hueco (el andén, entre los postes de la trajinera): x, y, ancho y alto del hueco; dx, dy y ancho del dibujo adentro. */
  const pasa = (cls, foto, x, y, w, h, dx, dy, an) => `<i class="paso" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><img class="${cls}" src="arte/tienda/${foto}.webp" alt="" draggable="false" style="left:${dx}px;top:${dy}px;width:${an}px"></i>`;
  const cajas = (cls, l) => l.map(([x, y, w, h], i) => `<i class="${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;animation-delay:-${(i * 1.37 % 4).toFixed(2)}s"></i>`).join('');
  const colibries = l => l.map(([x, y, k, d, r], i) => `<i class="colibri v${i % 3}" style="left:${x}px;top:${y}px;--k:${k};animation-duration:${d}s;animation-delay:-${r}s"><img src="arte/tienda/colibri-ala.webp" alt="" draggable="false"><img src="arte/tienda/colibri.webp" alt="" draggable="false"></i>`).join('');
  /* lo que se mueve en cada local; la clave es el nombre de su dibujo (D.TIENDAS[i].arte) */
  const AIRE = {
    0: () => polvo(18) + '<i class="moscas" style="left:1120px;top:250px"></i><i class="moscas" style="left:560px;top:180px;animation-delay:-1s"></i>',
    1: () => luces([[1056, 473, 90], [732, 392, 70], [814, 392, 70], [75, 330, 130, FRIO]]) + polvo(10),
    2: () => luces([[731, 231, 210], [473, 160, 90], [594, 162, 90], [1100, 160, 90]], 'foco') + polvo(26),
    3: () => luces([[146, 375, 150, NEON]], 'neon') + luces([[1015, 476, 60, FRIO]], 'foco') + luces(TIRA.map(([x, y]) => [x, y, 30]), 'foquito') + polvo(8),
    4: () => luces([[700, 158, 110], [1058, 158, 110]]) + petalos(18, 'jacaranda'),
    5: () => luces([[160, 375, 60], [202, 390, 60], [245, 370, 60], [285, 390, 60], [321, 375, 60], [200, 272, 70], [397, 272, 70], [592, 272, 70], [791, 272, 70], [986, 272, 70], [1187, 272, 70]]) + luces([[1046, 122, 120, FRIO], [871, 420, 110, FRIO]], 'foco') + regados('luciernaga', 16, 200, 560, 7),
    6: () => luces([[980, 123, 140, FRIO], [1270, 490, 80, 'rgba(90,255,150,.3)']], 'foco') + monarcas([[150, 26, 3], [220, 31, 14], [120, 34, 22], [270, 29, 9]]),
    7: () => luces([[907, 198, 190]], 'foco') + luces([[550, 342, 80], [755, 342, 80], [963, 342, 80]]) + luces([[122, 335, 26], [222, 332, 26]], 'foquito') + '<i class="agua" style="left:404px;top:426px;width:516px;height:100px"></i>' + monarcas([[170, 33, 6], [240, 38, 24]]),
    metro: () => pasa('tren', 'tren', 374, 180, 630, 273, -374, 0, 1376) + luces([[470, 78, 170, TUBO], [905, 78, 170, TUBO], [90, 96, 130, TUBO], [1290, 96, 130, TUBO]], 'foco') + polvo(10) + '<i class="tiembla"></i>',
    canal: () => pasa('bote', 'bote', 338, 200, 700, 262, 0, -10, 620) + '<i class="agua" style="left:345px;top:392px;width:690px;height:132px"></i><i class="bruma"></i><i class="bruma dos"></i>' + luces([[250, 178, 120], [1124, 178, 120]]) + monarcas([[230, 38, 9], [180, 46, 30]]),
    tlalocan: () => cajas('caida', [[792, 336, 136, 46], [338, 100, 56, 268], [1112, 106, 78, 272], [236, 130, 32, 250]]) + cajas('espuma', [[720, 366, 270, 56], [300, 356, 150, 44], [1080, 366, 150, 44]]) + cajas('onda', [[372, 432, 46, 12], [470, 410, 38, 10], [560, 446, 54, 14], [640, 412, 40, 10], [700, 486, 60, 16], [530, 500, 58, 15], [820, 436, 48, 12], [980, 422, 44, 11], [900, 504, 60, 15], [1000, 476, 54, 14], [430, 484, 56, 14], [760, 424, 40, 10]]) + '<i class="bruma"></i>' + regados('luciernaga', 9, 210, 520, 8) + lluvia(46),
    sol: () => '<i class="rayos-sol"></i>' + luces([[690, 212, 300, 'rgba(255,200,80,.3)']], 'foco') + colibries([[380, 250, .5, 17, 3], [860, 330, .42, 21, 11], [560, 380, .36, 25, 19]]) + polvo(22),
  };
  const foto = t => `<img src="arte/cosas/gato${t}-4.webp" alt="" draggable="false">`;
  const tienda = t => lienzo('tienda/' + t) + AIRE[t]();
  /** El Licenciado, con la ropa de cada local. */
  const gato = (t, atiende = true) => `<button class="gato" data-a="gato" title="Acariciar al gato" ${atiende ? '' : 'tabindex="-1"'}>${foto(t)}<img class="ojos" src="arte/cosas/gato${t}p-4.webp" alt="" draggable="false"></button>`;
  const mictlan = () => lienzo('tienda/mictlan') + luces([[880, 272, 60], [974, 272, 60], [216, 456, 90], [244, 496, 80], [1034, 438, 80], [1088, 492, 90], [1270, 412, 140], [50, 494, 30], [104, 494, 30]]) + '<i class="niebla"></i><i class="niebla dos"></i>' + petalos(12);
  /** El elenco recargado en el altar: quién, variante, gesto, centro x, altura de las manos y escala. Los de atrás van primero. */
  const ELENCO = [
    ['mictlantecuhtli', 0, 'normal', 688, 590, 1],
    ['quetzalcoatl', 0, 'normal', 150, 436, .6], ['tlaloc', 0, 'normal', 1226, 436, .6],
    ['danzante', 0, 'normal', 60, 604, .56], ['tehuana', 0, 'feliz', 1330, 604, .52], ['luchador', 0, 'normal', 440, 612, .6],
    ['sonidero', 0, 'feliz', 940, 612, .58], ['mariachi', 0, 'feliz', 236, 612, .7], ['abuela', 0, 'enojo', 1112, 610, .6],
  ];
  const portada = () => lienzo('portada') + ELENCO.map(([c, v, g, x, y, k], i) => P.svg(c, v, g, 'tit-fig', `left:${x - 270 * k}px;top:${y - 535 * k}px;width:${540 * k}px;height:${600 * k}px;animation-delay:-${i * .47}s`)).join('') + luces([[425, 535, 100], [475, 552, 90], [508, 540, 90], [861, 552, 90], [898, 530, 100], [935, 552, 90], [372, 352, 80], [1002, 352, 80]]) + petalos(18);
  /* lugares de la historia: la plaza de noche, la banqueta de enfrente y el local como era aquella noche */
  const LUGARES = {
    negocio: () => luces([[99, 303, 70], [150, 311, 60], [47, 436, 100], [79, 486, 80], [139, 500, 70], [1174, 493, 70], [1301, 497, 80], [1329, 452, 100]]) + luces([[1165, 380, 190, 'rgba(255,226,150,.2)']], 'foco') + polvo(16),
    anden: () => luces([[372, 418, 34], [417, 420, 34], [462, 443, 34], [507, 425, 34], [553, 418, 34], [597, 436, 34], [776, 422, 34], [820, 432, 34], [866, 443, 34], [910, 428, 34], [956, 426, 34], [1000, 426, 34]]) + luces([[688, 300, 420, 'rgba(255,150,50,.16)']], 'foco') + '<i class="niebla"></i>' + petalos(12),
    plaza: () => luces([[1324, 480, 80], [1180, 321, 150]]) + luces([[300, 150, 190, 'rgba(255,90,170,.26)'], [1010, 120, 170, 'rgba(90,220,255,.24)']], 'foco') + regados('luciernaga', 8, 240, 520, 8) + petalos(7),
    enfrente: () => luces([[688, 210, 330, 'rgba(90,255,214,.2)']], 'neon') + luces([[129, 125, 120]], 'foco') + polvo(8),
    aquella: () => luces([[49, 437, 100], [79, 484, 80], [139, 500, 70], [148, 309, 60], [1329, 452, 100], [1302, 497, 80], [1172, 490, 70]]) + luces([[1165, 380, 190, 'rgba(255,226,150,.2)']], 'foco') + polvo(16),
  };
  const lugar = n => lienzo('tienda/' + n) + LUGARES[n]();
  /* adornos: lo que cuelga del techo, el letrero, lo del mostrador y la luz */
  const COLOR = ['rgba(255,60,150,.95)', 'rgba(255,200,60,.95)', 'rgba(40,220,190,.95)', 'rgba(255,130,40,.95)', 'rgba(110,140,255,.95)'];
  const adornos = u => (u.techo ? `<img class="ad-techo" src="arte/adornos/techo-${u.techo}.webp" alt="" draggable="false">` : '') + (u.letrero ? `<img class="ad-letrero l-${u.letrero}" src="arte/adornos/letrero-${u.letrero}.webp" alt="" draggable="false">` : '')
    + (u.mostrador ? `<img class="ad-mostrador" src="arte/adornos/mostrador-${u.mostrador}.webp" alt="" draggable="false">` : '')
    + (u.luz ? `<i class="ad-luz z-${u.luz}"></i>${u.luz === 'fiesta' ? Array.from({ length: 15 }, (_, i) => `<i class="bombilla" style="left:${28 + i * 92}px;top:${70 + Math.round(26 * Math.sin((i % 5) / 4 * Math.PI))}px;--c:${COLOR[i % 5]};animation-delay:-${(i * .77 % 3).toFixed(2)}s"></i>`).join('') : ''}` : '');
  const mini = i => `<span class="mini"><img src="arte/tienda/m-${i}.webp" alt="" decoding="sync"></span>`;
  const vista = i => `<span class="vista"><img src="arte/tienda/${i}.webp" alt="" decoding="sync"><span class="g">${foto(i)}</span></span>`;
  /** Se soltó el agua: lo que detiene a quien ya se iba. */
  const aguacero = () => `<div class="aguacero">${lluvia(70)}</div>`;
  return { tienda, lugar, aguacero, adornos, mictlan, portada, gato, mini, vista };
})();
