/* Con Colmillo: música, calle, voces y efectos. Los efectos se hacen por código; lo demás son archivos locales en audio/. */
globalThis.SONIDO = (() => {
  const V = globalThis.VOCES || { hay: [], de: {} }, HAY = new Set(V.hay);
  let ctx = null, maestro = null, abierto = false, pista = null, quiere = '', modo = 'titulo', zona = 'barrio', ultimo = '', gritado = '', afuera = null, paso = null, cama = null, tPaso = 0, barcas = 0, hablando = null, toca = Infinity, tLatido = null;
  const aj = { efectos: true, musica: true, calle: true, voces: true, volumen: 0.6 };
  const SEGUN_ZONA = { barrio: 'cumbia', metro: 'metro', industrial: 'nortena', canal: 'canal', artistico: 'son', casona: 'son', tlalocan: 'tlalocan', torre: 'bolero', sol: 'sol' }, REINO = { tlalocan: true, sol: true };
  // lo que suena afuera del local y, en su propia lista, quien pasa vendiendo a gritos. Desde la Torre se oye lejos
  const CALLE = { barrio: ['camote', 'basura', 'perro', 'afilador', 'camion'], industrial: ['camion', 'perro', 'afilador', 'basura'], artistico: ['camote', 'globos', 'nieves', 'afilador', 'campana'], torre: ['helicoptero', 'camote', 'nieves', 'afilador', 'campana'], metro: ['torniquete', 'silbato'], canal: ['remos', 'pajaros'], tlalocan: ['ranas', 'truenito', 'pajaros', 'remos'], sol: ['caracol', 'aguila', 'sonajas', 'zumbido'] }; CALLE.casona = CALLE.artistico;
  // medido con ffmpeg: unos ruidos salieron hasta 13 dB más fuertes que otros; con esto se oyen parejos. Igual con las dos canciones más quedas
  const PAREJO = { camote: .42, afilador: .55, globos: .6, nieves: .6, campana: .8, basura: .85, helicoptero: 1.5, silbato: .36, torniquete: .8, remos: 1.2, pajaros: .5, ranas: 1.4, truenito: 1.2, caracol: .72, aguila: .5, sonajas: 1.35, zumbido: 1.5 }, QUEDA = { bolero: 1.4, son: 1.15, metro: .8 }, LEJOS = { torre: .4 };
  const PREGON = { barrio: ['gas', 'fierro', 'tamales', 'pan', 'agua', 'combi', 'periodico'], industrial: ['fierro', 'gas', 'tamales', 'agua', 'combi'], artistico: ['nieves', 'merengues', 'elotes', 'pan', 'loteria', 'periodico'], torre: ['merengues', 'elotes', 'nieves', 'tamales', 'periodico'], metro: ['periodico', 'vagonero', 'anden'], canal: ['elotes', 'nieves', 'flores', 'antojitos'], tlalocan: [], sol: [] }; PREGON.casona = PREGON.artistico;
  // lo que se oye siempre en un lugar, y qué tan fuerte
  const LECHO = { metro: ['metro', .2], canal: ['canal', .15], casona: ['fuente', .1], tlalocan: ['lluvia', .17], sol: ['viento', .14] };
  const NUEVOS = ['combi', 'periodico', 'loteria', 'vagonero', 'anden', 'flores', 'antojitos'], existe = x => !NUEVOS.includes(x) || HAY.has('pregon-' + x);
  const vol = v => Math.max(0, Math.min(1, v * aj.volumen)), azar = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- archivos ---------- */
  /** En la compu (doble clic) toca los .ogg de siempre. Instalado en el celular usa los .m4a por otro camino: el iPhone no deja mover el volumen de un audio normal ni que suene algo que no pediste con el dedo. */
  const enWeb = /^http/.test(globalThis.location?.protocol); const suena = src => enWeb ? new Cinta(src.replace('.ogg', '.m4a')) : new Audio(src);
  const cintas = new Map();   // las últimas que se oyeron, ya listas para sonar
  function carga(src) {
    if (!listo()) return Promise.reject(new Error('sin audio')); let p = cintas.get(src); cintas.delete(src);
    p ??= fetch(src).then(r => { if (!r.ok) throw new Error(src); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)); p.catch(() => cintas.delete(src)); cintas.set(src, p);
    for (const [q, n] of [['musica-', 2], ['fondo-', 1]]) { const cs = [...cintas.keys()].filter(k => k.includes(q)); if (cs.length > n) cintas.delete(cs[0]); }   // una canción abierta pesa hasta 17 MB: solo las dos últimas
    if (cintas.size > 10) cintas.delete(cintas.keys().next().value); return p;
  }
  /** Se maneja igual que un Audio, pero suena por el mismo aparato que los efectos. */
  class Cinta extends EventTarget {
    #vol = 1; #pos = 0; #t0 = 0; #buf = null; #nodo = null; #gana = null; #trae;   // privados: el juego le cuelga a cada audio sus propias notas (n, v, k)
    constructor(src) { super(); Object.assign(this, { src, loop: false, paused: true, ended: false, playbackRate: 1 }); this.#trae = carga(src); this.#trae.catch(() => {}); }
    get volume() { return this.#vol; } set volume(v) { this.#vol = v; this.#gana?.gain.setTargetAtTime(v, ctx.currentTime, .012); }
    get duration() { return this.#buf?.duration ?? NaN; } get currentTime() { if (this.paused || !this.#nodo) return this.#pos; const t = this.#pos + (ctx.currentTime - this.#t0) * this.playbackRate; return this.loop ? t % this.#buf.duration : Math.min(t, this.#buf.duration); } set currentTime(t) { this.#pos = t; }
    async play() {
      this.paused = false; try { this.#buf = await this.#trae; } catch (e) { this.paused = true; this.dispatchEvent(new Event('error')); throw e; }
      if (this.paused || this.#nodo) return; const n = this.#nodo = ctx.createBufferSource(), g = this.#gana = ctx.createGain(); n.buffer = this.#buf; n.loop = this.loop; n.playbackRate.value = this.playbackRate; g.gain.value = this.#vol; n.connect(g).connect(ctx.destination);
      n.onended = () => { if (this.#nodo !== n || this.paused) return; this.#nodo = null; this.paused = this.ended = true; this.dispatchEvent(new Event('ended')); }; this.#t0 = ctx.currentTime; n.start(0, this.#pos % this.#buf.duration);
    }
    pause() { if (this.paused) return; this.#pos = this.currentTime; this.paused = true; const n = this.#nodo; this.#nodo = null; try { n?.stop(); } catch { /* no había empezado */ } }
  }
  if (enWeb) { const despierta = () => { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume()?.catch(() => {}); }; ['touchend', 'click', 'visibilitychange'].forEach(e => document.addEventListener(e, despierta)); }   // una llamada o bloquear la pantalla lo duermen
  function fundir(a, a1, ms, fin) {
    const v0 = a.volume, t0 = performance.now(); clearInterval(a.f);
    a.f = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, v0 + (a1 - v0) * k)); if (k === 1) { clearInterval(a.f); fin?.(); } }, 40);
  }
  const NIVEL = 0.42, iba = {};   // iba: en qué segundo se quedó cada canción, para que no empiece siempre igual
  /** Quien habla manda: la música y la calle se agachan para que se entienda. */
  function equilibra(ms = 300) {
    if (pista) fundir(pista, vol(NIVEL * pista.k * (hablando ? .3 : Math.min(afuera?.grita ? .38 : 1, paso?.baja ?? 1))), ms);
    if (afuera) fundir(afuera, vol(afuera.v * (hablando ? .2 : 1)), ms);
    if (paso) fundir(paso, vol(paso.v * (hablando ? .25 : 1)), ms); if (cama) fundir(cama, vol(cama.v * (hablando ? .4 : 1)), ms);
  }
  function musica() {
    if (!abierto) return;
    const n = aj.musica && !document.hidden ? quiere : '';
    if (pista && pista.n === n) return equilibra(200);
    if (pista) { const v = pista; fundir(v, 0, 700, () => { iba[v.n] = v.currentTime; v.pause(); }); pista = null; }
    if (!n) return;
    const a = suena(`audio/musica-${n}.ogg`); a.loop = true; a.volume = 0; a.n = n; a.k = QUEDA[n] || 1; if (iba[n]) a.currentTime = iba[n]; pista = a;
    a.play().then(() => equilibra(1200)).catch(() => { if (pista === a) pista = null; });
  }
  function enLaCalle(archivo, v, grita) {
    const a = afuera = suena(`audio/${archivo}.ogg`); a.v = v; a.grita = grita; a.volume = vol(v);
    const fin = () => { if (afuera === a) { afuera = null; equilibra(900); } };
    a.addEventListener('ended', fin); a.addEventListener('error', fin); a.play().then(() => equilibra(350)).catch(fin); return a;
  }
  const pregon = n => existe(n) && enLaCalle('pregon-' + n, 1.3 * (LEJOS[zona] || 1), !LEJOS[zona]);
  const enCalle = () => abierto && aj.calle && !document.hidden && (modo === 'dia' || modo === 'manana');
  /** Cada tanto pasa alguien por la calle: el primero, a los pocos segundos de abrir y siempre gritando. Nunca van dos ruidos seguidos sin una voz, salvo donde casi no pasan vendedores (ahí el mismo grito cansaría) o donde no hay ninguno. */
  let ruidos = 9;
  function ronda() {
    releva(); if (!enCalle() || hablando || afuera || paso || performance.now() < toca) return;
    const g = PREGON[zona].filter(existe), grita = g.length > 0 && (ruidos >= 4 - Math.min(3, g.length) || g.length > 2 && Math.random() < .6), l = grita ? g : CALLE[zona], otros = l.filter(x => x !== (grita ? gritado : ultimo)), n = azar(otros.length ? otros : l); if (!n) return;
    if (grita) { pregon(gritado = n); ruidos = 0; } else { enLaCalle('calle-' + (ultimo = n), .6 * (PAREJO[n] || 1) * (LEJOS[zona] || 1), false); ruidos++; }
    toca = performance.now() + 15000 + Math.random() * 15000;
  }
  /** El agua del canal, la lluvia, el murmullo del andén. Cuando se le va a acabar la cinta entra otra igual encima, para que no se note la vuelta. */
  function lecho() { const [n, v] = enCalle() && LECHO[llueve ? 'tlalocan' : zona] || []; if (cama?.n === n) return; const a = cama; cama = null; if (a) fundir(a, 0, 900, () => a.pause()); if (n) tiende(n, v); }
  function tiende(n, v) { const a = cama = suena(`audio/fondo-${n}.ogg`); a.n = n; a.v = v; a.volume = 0; a.play().then(() => cama === a && equilibra(1400)).catch(() => { if (cama === a) cama = null; }); }
  function releva() { const a = cama; if (a && a.duration - a.currentTime < 2.8) { fundir(a, 0, 1500, () => a.pause()); tiende(a.n, a.v); } }
  /** El tren del andén y la trajinera de los mariachis suenan cuando se ven pasar: avisa su propia animación (estilo.css). Una de cada tres trajineras trae música, y la nuestra se calla mientras. */
  const PASAN = { tren: () => ['tren', .42, 0, .75], bote: () => barcas++ % 3 ? ['remos', .55, 14000, 1] : ['mariachi', .7, 6800, .1] };
  function pasa(e) {
    const p = PASAN[e.animationName]?.(); if (!p) return; const [n, v, tarda, baja] = p; clearTimeout(tPaso);
    tPaso = setTimeout(() => { if (!enCalle() || paso) return; const a = paso = suena(`audio/calle-${n}.ogg`), fin = () => { if (paso === a) { paso = null; equilibra(1200); } }; a.v = v; a.baja = baja; a.volume = vol(v * (hablando ? .25 : 1)); a.addEventListener('ended', fin); a.addEventListener('error', fin); a.play().then(() => equilibra(1200)).catch(fin); }, tarda);
  }
  function seFue() { clearTimeout(tPaso); const a = paso; paso = null; if (a) fundir(a, 0, 500, () => a.pause()); }
  ['animationstart', 'animationiteration'].forEach(e => document.addEventListener(e, pasa));
  let llueve = false;
  function ambiente(m, z, agua = false) {
    const eraCalle = modo === 'dia' || modo === 'manana', esCalle = m === 'dia' || m === 'manana';
    if (esCalle && !eraCalle) { toca = Math.min(toca, performance.now() + 5000 + Math.random() * 3000); ruidos = 9; } if (!esCalle || zona !== z) seFue();
    modo = m; zona = z; llueve = agua; lecho(); quiere = m === 'mictlan' ? '' : m === 'dia' || REINO[z] && m !== 'final' ? SEGUN_ZONA[z] : m === 'manana' || m === 'cierre' || m === 'lamina' ? 'bolero' : 'cucaracha';
    if ((pista?.n || '') !== quiere) musica();
    if (m === 'mictlan' && !tLatido) tLatido = setInterval(tambor, 1700); else if (m !== 'mictlan' && tLatido) { clearInterval(tLatido); tLatido = null; }
  }
  /** El navegador solo permite sonar después del primer clic o tecla. */
  function abrir() { if (abierto) return; abierto = true; musica(); lecho(); setInterval(ronda, 1000); removeEventListener('pointerdown', abrir); removeEventListener('keydown', abrir); }
  addEventListener('pointerdown', abrir); addEventListener('keydown', abrir);
  /** Al minimizar o cambiar de ventana se calla todo. Quien estaba hablando sigue en donde iba cuando regresas. */
  document.addEventListener('visibilitychange', () => {
    musica(); lecho(); if (!document.hidden) return hablando?.va && hablando.toca();
    seFue(); hablando?.pause(); const a = afuera; afuera = null; if (a) fundir(a, 0, 300, () => a.pause());
  });

  /* ---------- voces ---------- */
  function callar() { if (!hablando) return; const a = hablando; hablando = null; clearTimeout(a.t); fundir(a, 0, 90, () => a.pause()); equilibra(500); }
  /** Alguien habla con su voz grabada. Regresa false si no hay grabación. luego: espera a que termine quien está hablando. tono: 1 es el suyo. */
  function decir(n, { v = 1.6, tarda = 0, luego = false, tono = 1 } = {}) {
    if (globalThis.MOTOR?.estado()?.g === 'f' && HAY.has(n + '-f')) n += '-f';   // lo que te dicen distinto si juegas con la nieta («mija», «jefa») trae su propia grabación
    if (!aj.voces || !HAY.has(n)) return false;
    if (luego && hablando) { hablando.sigue = [n, { v, tarda, tono }]; return true; }
    callar(); const a = hablando = suena(`audio/voz/${n}.ogg`); a.volume = vol(v); if (tono !== 1) { a.preservesPitch = false; a.playbackRate = tono; }
    const fin = () => { if (hablando !== a) return; hablando = null; a.sigue ? decir(...a.sigue) : equilibra(700); };
    a.addEventListener('ended', fin); a.addEventListener('error', fin);
    a.toca = () => a.play().then(() => equilibra(180)).catch(() => document.hidden || fin());
    a.t = setTimeout(() => { a.va = true; if (!document.hidden) a.toca(); }, tarda); return true;
  }
  /** «Mmm…»: tres por voz, con el tono un poco movido y nunca el mismo dos veces seguidas. */
  let ultimoMmm = 0;
  function mmm(boca, tarda, i) { if (!i || i === ultimoMmm) i = azar([1, 2, 3].filter(x => x !== ultimoMmm)); ultimoMmm = i; return decir(`g-${boca}-m${i}`, { v: 1.45, tarda, tono: .95 + Math.random() * .1 }); }
  /** Dice lo que eligió HISTORIA.dicho. Si todavía no está grabado, se le oye pensarlo o negarse; nunca algo que no va con el globo. */
  function dice(cara, d, tarda = 0) {
    if (!aj.voces || cara === 'mimo') return false; const m = /^g-(.+)-m(\d)$/.exec(d.c);
    return m ? mmm(m[1], tarda, +m[2]) : decir(d.c, { tarda, v: d.c.startsWith('g-') ? 1.45 : 1.6 }) || persona(cara, d.c.endsWith('-r4') ? 'no' : 'h', tarda, d.t);
  }
  /** Lo que se le oye a alguien: su frase (s saluda, t trato, e enojo), su «no», su «Mmm…» (mm y h, lo piensa; si, contento) o, si no está grabado, un balbuceo del largo de lo que dice. */
  function persona(cara, que, tarda = 0, texto = '') {
    if (!aj.voces || cara === 'mimo') return false; callar();
    if ('ste'.includes(que) && decir(`${cara}-${que}`, { tarda })) return true;
    const r = que === 't' || que === 'si' ? 'si' : que === 'e' || que === 'no' ? 'no' : 'mm', boca = V.de[cara];
    if (boca && (r === 'no' ? decir(`g-${boca}-no`, { v: 1.45, tarda }) : mmm(boca, tarda, r === 'si' ? 2 - (ultimoMmm === 2) : 0))) return true;      // el 2 sube y suena contento; el 3 baja, así que ese no
    murmullo('sh'.includes(que) ? 's' : r, cara, tarda / 1000, texto.length); return false;
  }
  /** Balbuceo de muñeco para quien todavía no tiene voz grabada: sílabas sin palabras, con la garganta de cada quien. Sube si hay trato y baja si no. */
  const VOCAL = { a: [760, 1300], e: [480, 1900], i: [320, 2250], o: [500, 920], u: [350, 780] };
  function murmullo(t, cara = '', t0 = 0, letras = 0) {
    if (!listo()) return; const p = globalThis.GENTE?.P[cara], ella = p?.g === 'f', h = [...cara].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) / 997;
    const muerte = cara === 'mictlantecuhtli', f0 = muerte ? 58 : (ella ? 190 : 96) * (1 + h * .55), paso = muerte ? .2 : .1 + (1 - h) * .045, n = letras ? Math.max(4, Math.min(muerte ? 7 : 12, Math.round(letras / 8))) : t === 's' ? 8 : t === 'mm' ? 3 : 4;
    const o = ctx.createOscillator(), g = ctx.createGain(), ini = ctx.currentTime + t0 + .04; o.type = 'sawtooth'; o.frequency.value = f0; g.gain.value = 0; g.connect(maestro);
    const boca = [[5, 1.5], [9, 1.5]].map(([q, v]) => { const b = ctx.createBiquadFilter(), w = ctx.createGain(); b.type = 'bandpass'; b.Q.value = q; w.gain.value = v; o.connect(b).connect(w).connect(g); return b; });
    let x = ini;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), d = paso * (i === n - 1 ? 2 : .8 + Math.random() * .5), v = VOCAL[azar([...'aaaeeooiu'])];
      const tono = f0 * (t === 'si' ? 1 + k * .42 : t === 'no' ? 1.12 - k * .36 : 1.06 + Math.sin(k * 5 + h * 6) * .13 - k * .1);
      o.frequency.setTargetAtTime(tono, x, .022); boca.forEach((b, z) => b.frequency.setTargetAtTime(v[z] * (ella ? 1.16 : 1), x, .02));
      g.gain.setTargetAtTime(i % 3 === 1 ? .5 : .68, x + .01, .012); g.gain.setTargetAtTime(.03, x + d * .74, .018);
      if (Math.random() < .5) ruido(x - ctx.currentTime, .024, .22, 1900 + Math.random() * 2400);
      x += d;
    }
    g.gain.setTargetAtTime(0, x, .02); o.start(ini); o.stop(x + .2);
    if (pista && !hablando) { fundir(pista, vol(NIVEL * pista.k * .45), 120); setTimeout(() => equilibra(450), (x - ctx.currentTime) * 1000); }
  }

  /* ---------- efectos por código ---------- */
  function listo() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
      ctx = new A(); maestro = ctx.createGain(); maestro.connect(ctx.destination);
    }
    maestro.gain.value = 1.2 * aj.volumen;
    if (ctx.state !== 'running') ctx.resume()?.catch(() => {});   // también si se cayó el dispositivo de audio: vuelve con el siguiente ruido
    return true;
  }
  function nota(f, t = 0, d = 0.15, { tipo = 'triangle', v = 0.2, a = 0.005, a2 = null, q = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + t;
    o.type = tipo; o.frequency.setValueAtTime(f, t0); if (a2) o.frequency.exponentialRampToValueAtTime(a2, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    let s = o; if (q) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.setValueAtTime(q, t0); b.frequency.linearRampToValueAtTime(q * 2.1, t0 + d * .4); b.frequency.linearRampToValueAtTime(q * .8, t0 + d); b.Q.value = 3; o.connect(b); s = b; }
    s.connect(g).connect(maestro); o.start(t0); o.stop(t0 + d + 0.02);
  }
  function ruido(t = 0, d = 0.06, v = 0.15, f = 1800) {
    const n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), g = ctx.createGain(), q = ctx.createBiquadFilter();
    q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(maestro); s.start(ctx.currentTime + t);
  }
  const metal = (f, t, v = .14, d = .45) => [1, 1.25].forEach(k => { nota(f * k, t, d, { tipo: 'sawtooth', v: v * .42, a: .03 }); nota(f * k, t, d, { v: v * .7, a: .02 }); });
  const golpe = (t, v, f = 84) => { nota(f, t, .55, { tipo: 'sine', v, a: .004, a2: f * .46 }); ruido(t, .05, v * .5, 320); };
  const campanitas = (l, t = 0, v = .1) => l.forEach((f, i) => nota(f, t + i * .08, .7, { tipo: 'sine', v }));
  /** El Mictlán late: huéhuetl y, a veces, una ocarina. */
  function tambor() {
    if (!abierto || !aj.musica || document.hidden || !listo()) return; const v = hablando ? .22 : .5;
    golpe(0, v); golpe(.3, v * .6); if (Math.random() < .3) golpe(.85, v * .45, 120);
    if (!hablando && Math.random() < .3) nota(azar([294, 349, 392, 440]), .4, 1.6, { tipo: 'sine', v: .06, a: .35, a2: azar([262, 294, 349]) });
  }
  const FX = {
    clic: () => ruido(0, 0.035, 0.3, 2300),
    hoja: () => { ruido(0, .16, .28, 2600); ruido(.09, .2, .2, 4200); },
    puerta: () => { nota(1568, 0, 0.5, { tipo: 'sine', v: 0.14 }); nota(1175, 0.14, 0.7, { tipo: 'sine', v: 0.14 }); nota(2350, 0.02, 0.3, { tipo: 'sine', v: 0.05 }); },
    oferta: () => { ruido(0, 0.05, 0.42, 700); nota(330, 0, 0.09, { v: 0.24 }); },
    caja: () => { ruido(0, 0.08, 0.35, 3200); nota(1760, 0.1, 0.5, { tipo: 'sine', v: 0.2 }); nota(2217, 0.13, 0.5, { tipo: 'sine', v: 0.13 }); [0, .07, .12, .2].forEach(t => ruido(.24 + t, .04, .2, 5200)); },
    compra: () => { ruido(0, 0.05, 0.35, 500); nota(523, 0.03, 0.12); nota(784, 0.12, 0.2); },
    enojo: () => { nota(196, 0, 0.18, { tipo: 'sawtooth', v: 0.22 }); nota(155, 0.13, 0.3, { tipo: 'sawtooth', v: 0.22 }); },
    adios: () => { nota(392, 0, 0.14, { v: 0.21 }); nota(294, 0.13, 0.24, { v: 0.21 }); },
    martillo: () => { ruido(0, 0.09, 1.6, 320); ruido(0.2, 0.12, 1.8, 260); },
    puja: () => nota(660, 0, 0.12, { tipo: 'square', v: 0.2 }),
    logro: () => { [[349, 0, .13], [349, .15, .13], [349, .3, .13], [466, .45, .3], [587, .72, .6]].forEach(([f, t, d]) => metal(f, t, .16, d)); },
    mejora: () => { nota(392, 0, 0.3, { v: 0.2, a2: 880 }); nota(1175, .24, .4, { tipo: 'sine', v: .1 }); },
    hipnosis: () => { nota(220, 0, 1.1, { tipo: 'sine', v: 0.2, a2: 440 }); nota(224, 0, 1.1, { tipo: 'sine', v: 0.2, a2: 446 }); [0, .1, .2, .3, .4].forEach(t => ruido(.2 + t, .07, .22, 5600)); },
    mal: () => [392, 370, 349, 294].forEach((f, i) => metal(f, i * 0.3, .15, i === 3 ? 1 : .28)),
    victoria: () => { FX.logro(); [[587, 1.5, .13], [587, 1.65, .13], [587, 1.8, .13], [698, 1.95, .3], [932, 2.25, .9]].forEach(([f, t, d]) => metal(f, t, .17, d)); },
    miau: () => { nota(520, 0, .62, { tipo: 'sawtooth', v: .5, a: .07, a2: 400, q: 700 }); nota(780, .02, .5, { tipo: 'sawtooth', v: .3, a: .1, a2: 560, q: 1100 }); },
    chancla: () => { ruido(0, .05, 1.2, 1500); ruido(.01, .09, .8, 420); nota(160, 0, .1, { v: .4, a2: 70 }); },
    // entre más raro lo que llega, más ruido hace
    raro2: () => campanitas([1318, 1760, 2349], 0, .09),
    raro3: () => { campanitas([784, 988, 1175, 1568, 1976], 0, .12); ruido(.35, .5, .05, 6500); },
    raro4: () => { [[392, 0, .15], [523, .15, .15], [659, .3, .15], [784, .45, .8]].forEach(([f, t, d]) => metal(f, t, .17, d)); campanitas([1568, 2093, 2637], .55, .08); },
    raro5: () => { golpe(0, .66, 96); golpe(.22, .66, 96); [[392, .44, .15], [523, .58, .15], [659, .72, .15], [784, .86, .3], [1047, 1.15, 1.2]].forEach(([f, t, d]) => metal(f, t, .18, d)); campanitas([2093, 2637, 3136, 3951], 1.2, .07); },
    raro6: () => { nota(110, 0, 1.6, { tipo: 'sine', v: .3, a: .3, a2: 165 }); campanitas([988, 1319, 1480, 1976, 2637], .3, .09); ruido(.4, .9, .06, 5200); },
    cortina: () => { for (let i = 0; i < 15; i++) { ruido(.3 + i * .085, .07, .5 - i * .012, 900 + i * 90); nota(150 + i * 9, .3 + i * .085, .05, { tipo: 'square', v: .05 }); } golpe(1.65, .6, 110); },
    trueno: () => { golpe(0, .7, 70); ruido(0, 1.5, .62, 160); ruido(.18, 1.1, .32, 420); },
    moneda: () => { ruido(0, .03, .5, 5200); for (let i = 0; i < 12; i++) nota(i % 2 ? 2790 : 2637, i * .105, .13, { tipo: 'sine', v: .03 + .07 * Math.abs(6 - i) / 6 }); [[1.4, .17], [1.56, .1], [1.66, .06], [1.72, .04]].forEach(([s, v]) => { nota(2093, s, .3, { tipo: 'sine', v }); ruido(s, .03, v * 2.4, 3600); }); },
    frijol: () => { ruido(0, .035, .8, 1100); nota(240, 0, .06, { v: .24, a2: 170 }); },
    favor: () => { golpe(0, .6, 90); campanitas([523, 659, 784, 1047, 1319], .12, .13); },
  };
  const fx = (n, tarda = 0) => { if (!aj.efectos || !FX[n]) return; tarda ? setTimeout(() => fx(n), tarda) : listo() && FX[n](); };
  function ajustar(k, v) {
    aj[k] = v; if (k === 'voces' && !v) callar();
    if (k === 'calle') { if (!v) { if (afuera) { afuera.pause(); afuera = null; } seFue(); } lecho(); }
    if (k === 'musica') musica(); else equilibra(200);
  }
  /** Qué está pasando ahora, para las pruebas. */
  const estado = () => ({ abierto, modo, zona, oculto: document.hidden, habla: hablando?.src.split('/').pop() || '', calle: afuera?.src.split('/').pop() || '', paso: paso?.src.split('/').pop() || '', fondo: cama?.n || '', musica: pista?.n || '', faltan: Math.round((toca - performance.now()) / 1000) });
  return { fx, persona, dice, decir, callar, pregon, ambiente, ajustar, aj, estado, hay: n => HAY.has(n) };
})();
