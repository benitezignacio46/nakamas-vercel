// Cliente de la trivia Nakamas. Habla con el servidor (server.js) por /api.

const $ = id => document.getElementById(id);
const SESION = "nakamas_sesion_v1";

let sesion = null;      // { nombre, token }
let info = null;        // datos generales (islas, intentos, etc.)
let yo = null;          // progreso de esta persona
let ronda = null;       // { rondaId, preguntas, isla }
let actual = 0;
let bloqueado = false;
let resultadoFinal = null;
let timerRanking = null;

/* ---------- Sesión guardada en el navegador ---------- */
function leerSesion() {
  try { return JSON.parse(localStorage.getItem(SESION)); } catch (e) { return null; }
}
function guardarSesion(s) {
  try { localStorage.setItem(SESION, JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ }
}
function borrarSesion() {
  try { localStorage.removeItem(SESION); } catch (e) { /* nada */ }
}

/* ---------- Comunicación con el servidor ---------- */
async function api(ruta, opciones = {}) {
  const headers = {};
  if (opciones.cuerpo) headers["Content-Type"] = "application/json";
  if (sesion) headers.Authorization = "Bearer " + sesion.token;
  let resp;
  try {
    resp = await fetch("/api" + ruta, {
      method: opciones.metodo || "GET",
      headers,
      body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined
    });
  } catch (e) {
    throw new Error("No se pudo conectar con el servidor.");
  }
  let datos = {};
  try { datos = await resp.json(); } catch (e) { /* sin cuerpo */ }
  if (!resp.ok) {
    const err = new Error(datos.error || "Error del servidor.");
    err.status = resp.status;
    throw err;
  }
  return datos;
}

/* ---------- Pantallas ---------- */
function mostrar(id) {
  // Al cambiar de pantalla se frenan los videos (y la galería deja de descargar el clip)
  document.querySelectorAll("video").forEach(v => v.pause());
  if (id !== "galeria") {
    if (galeria) enviarSombreros();
    const g = $("clipGaleria");
    g.removeAttribute("src");
    g.load();
  }
  ["entrada", "mapa", "quiz", "result", "galeria"].forEach(s => $(s).classList.add("hidden"));
  $(id).classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  clearInterval(timerRanking);
  if (id === "mapa") timerRanking = setInterval(cargarRanking, 30000);
}

/* ---------- Cuenta regresiva ---------- */
function actualizarCuenta() {
  if (!info) return;
  const falta = new Date(info.fechaAnoNuevo) - new Date();
  if (isNaN(falta)) { $("cuenta").classList.add("hidden"); return; }
  if (falta <= 0) { $("cuenta").textContent = "🎉 ¡Feliz Año Nuevo, Nakamas! 🎉"; return; }
  const d = Math.floor(falta / 86400000);
  const h = Math.floor(falta / 3600000) % 24;
  const m = Math.floor(falta / 60000) % 60;
  const s = Math.floor(falta / 1000) % 60;
  $("cuenta").textContent = `⏳ Faltan ${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s para el Año Nuevo`;
}

/* ---------- Entrada ---------- */
$("entradaForm").addEventListener("submit", async e => {
  e.preventDefault();
  $("entradaMsg").textContent = "";
  $("entrarBtn").disabled = true;
  try {
    const r = await api("/entrar", { metodo: "POST", cuerpo: { nombre: $("nombreInput").value, token: sesion && sesion.token } });
    sesion = { nombre: r.nombre, token: r.token };
    guardarSesion(sesion);
    await irAlMapa();
  } catch (err) {
    $("entradaMsg").textContent = err.message;
  } finally {
    $("entrarBtn").disabled = false;
  }
});

/* ---------- Mapa de islas ---------- */
async function irAlMapa() {
  $("avisoMapa").textContent = "";
  try {
    yo = await api("/yo");
  } catch (err) {
    if (err.status === 401) { sesion = null; borrarSesion(); mostrar("entrada"); return; }
    $("avisoMapa").textContent = err.message;
  }
  renderMapa();
  mostrar("mapa");
  cargarRanking();
}

function renderMapa() {
  $("jugadorInfo").innerHTML = "";
  const quien = document.createElement("span");
  quien.append("Jugando como ");
  const b = document.createElement("b");
  b.textContent = sesion.nombre;
  const pts = yo ? yo.puntos : 0;
  quien.append(b, ` · ${pts} ${pts === 1 ? "punto" : "puntos"}`);
  $("jugadorInfo").append(quien);

  const cont = $("islas");
  cont.innerHTML = "";
  renderProgreso();

  // Las islas "bonus" aparecen recién cuando se completaron todas las principales
  const islasBonus = info.islas.filter(i => i.bonus);
  const islasPrincipales = info.islas.filter(i => !i.bonus);
  const todasCompletadas = islasPrincipales.every(i => yo && yo.islas[i.id] && yo.islas[i.id].completadas > 0);
  const islasVisibles = todasCompletadas ? [...islasPrincipales, ...islasBonus] : islasPrincipales;

  islasVisibles.forEach(i => {
    const prog = yo && yo.islas[i.id];
    const usados = prog ? prog.intentos : 0;
    const enCurso = prog && prog.enCurso;
    const agotada = !i.galeria && usados >= info.intentosPorIsla && !enCurso;

    const btn = document.createElement("button");
    btn.className = i.bonus ? "isla isla-risas" : "isla";
    btn.disabled = agotada;

    const ico = document.createElement("span");
    ico.className = "ico";
    ico.textContent = i.emoji;

    const cuerpo = document.createElement("span");
    const nom = document.createElement("span");
    nom.className = "nom";
    nom.textContent = i.nombre;
    const desc = document.createElement("span");
    desc.className = "desc";
    desc.textContent = i.descripcion;
    cuerpo.append(nom, document.createElement("br"), desc);

    const chip = (texto, clase) => {
      const c = document.createElement("span");
      c.className = "chip" + (clase ? " " + clase : "");
      c.textContent = texto;
      cuerpo.append(c);
    };
    if (i.galeria) {
      chip(`${i.preguntas} ${i.preguntas === 1 ? "clip" : "clips"}`);
      chip("Sin puntaje");
    } else {
      chip(`${i.preguntas} preguntas`);
      if (prog && prog.completadas > 0) chip(`Mejor: ${prog.mejor}/${prog.total}`, "ok");
      chip(enCurso ? "En curso" : agotada ? "Ya jugada" : `Intentos: ${usados}/${info.intentosPorIsla}`);
    }
    const aporte = yo && yo.progreso && yo.progreso.porIsla[i.id];
    if (aporte) chip(`Aporta ${pct(aporte.aporte)}% de ${pct(aporte.maximo)}%`, "oro");
    else if (i.bonus) chip("⭐ Bonus", "oro");

    btn.append(ico, cuerpo);
    btn.onclick = () => (i.galeria ? verClips(i) : empezar(i));
    cont.append(btn);
  });
}

// 72.5 -> "72,5"
const pct = n => String(n).replace(".", ",");

// Barra de progreso total (cada isla principal vale 25%) y cartel del rol
function renderProgreso() {
  const p = yo && yo.progreso;
  if (!p) { $("progresoBox").classList.add("hidden"); $("rolBox").classList.add("hidden"); return; }
  $("progresoBox").classList.remove("hidden");
  $("progresoTxt").textContent = `Progreso total: ${pct(p.porcentaje)}%`;
  $("progresoBar").style.width = Math.min(p.porcentaje, 100) + "%";
  $("metaLinea").style.left = p.porcentajeParaRol + "%";
  $("progresoMeta").textContent = p.ganoRol
      ? `🏅 ¡Ganaste el rol ${info.rol}!`
      : `Superá el ${p.porcentajeParaRol}% para ganar el rol ${info.rol}`;
  $("rolNombre").textContent = info.rol;
  $("rolBox").classList.toggle("hidden", !p.ganoRol);
}

/* ---------- Tabla de posiciones ---------- */
async function cargarRanking() {
  const cont = $("ranking");
  let datos;
  try {
    datos = await api("/ranking");
  } catch (err) {
    cont.textContent = "";
    const p = document.createElement("p");
    p.className = "rank-vacio";
    p.textContent = "No se pudo cargar la tabla.";
    cont.append(p);
    return;
  }
  cont.innerHTML = "";
  if (datos.ranking.length === 0) {
    const p = document.createElement("p");
    p.className = "rank-vacio";
    p.textContent = "Todavía nadie terminó una isla. ¡Sé el primero!";
    cont.append(p);
    return;
  }
  const medalla = ["🥇", "🥈", "🥉"];
  const fila = f => {
    const esYo = sesion && f.nombre.toLowerCase() === sesion.nombre.toLowerCase();
    const div = document.createElement("div");
    div.className = "rank-fila" + (f.posicion <= 3 ? " top" + f.posicion : "") + (esYo ? " yo" : "");

    const pos = document.createElement("div");
    pos.className = "rank-pos";
    pos.textContent = f.posicion <= 3 ? medalla[f.posicion - 1] : "#" + f.posicion;

    const nom = document.createElement("div");
    const n = document.createElement("div");
    n.className = "rank-nom";
    n.textContent = f.nombre + (esYo ? " (vos)" : "");
    const det = document.createElement("div");
    det.className = "rank-det";
    det.textContent = `${f.islas} ${f.islas === 1 ? "isla" : "islas"}` + (f.rol ? ` · 🏅 ${info.rol}` : "");
    nom.append(n, det);

    const pts = document.createElement("div");
    pts.className = "rank-pts";
    pts.textContent = f.puntos;
    const peq = document.createElement("small");
    peq.textContent = `de ${f.posibles}`;
    pts.append(peq);

    div.append(pos, nom, pts);
    return div;
  };
  datos.ranking.forEach(f => cont.append(fila(f)));
  if (datos.yo && datos.yo.posicion > datos.ranking.length) {
    const sep = document.createElement("div");
    sep.className = "rank-sep";
    sep.textContent = "···";
    cont.append(sep, fila(datos.yo));
  }
  return datos;
}

/* ---------- Ronda de preguntas ---------- */
// Isla de solo ver clips: un clip por vez (Anterior / Siguiente), sin preguntas ni puntaje.
// Cada clip se puede "vestir" con sombreros 👒 que se acumulan al tocar el botón (máximo por persona, lo define el servidor).
let galeria = null; // { clips, maximo, i, pendientes, timer }

async function verClips(isla) {
  $("avisoMapa").textContent = "";
  let datos;
  try {
    datos = await api("/clips?isla=" + encodeURIComponent(isla.id));
  } catch (err) {
    $("avisoMapa").textContent = err.message;
    return;
  }
  galeria = { clips: datos.clips, maximo: datos.maximo, i: 0, pendientes: {}, timer: null };
  $("galeriaTitulo").textContent = `${isla.emoji} ${isla.nombre}`;
  const hay = datos.clips.length > 0;
  $("galeriaMsg").textContent = hay ? "" : "Todavía no hay clips en esta isla.";
  $("galeriaCuerpo").classList.toggle("hidden", !hay);
  mostrar("galeria");
  if (hay) mostrarClip();
}

function mostrarClip() {
  const c = galeria.clips[galeria.i];
  $("clipContador").textContent = `Clip ${galeria.i + 1} de ${galeria.clips.length}`;
  $("clipTitulo").textContent = c.titulo;
  const v = $("clipGaleria");
  v.pause();
  v.src = c.video;
  v.load();
  $("anteriorBtn").disabled = galeria.i === 0;
  $("siguienteBtn").disabled = galeria.i === galeria.clips.length - 1;
  dibujarSombreros();
  actualizarSombreros();
}

function irAClip(delta) {
  enviarSombreros();
  galeria.i = Math.max(0, Math.min(galeria.clips.length - 1, galeria.i + delta));
  mostrarClip();
}

// Posición "al azar" pero fija para cada sombrero, así el montón no cambia al volver a un clip
function azar(n, semilla, k) {
  const t = Math.sin((n + 1) * (12.9898 + k * 7.31) + (semilla + 1) * 78.233) * 43758.5453;
  return t - Math.floor(t);
}
function agregarSombrero(n, nuevo) {
  const el = document.createElement("span");
  el.className = "sombrero" + (nuevo ? " nuevo" : "");
  el.textContent = "👒";
  el.style.setProperty("--x", (3 + azar(n, galeria.i, 1) * 88).toFixed(1) + "%");
  el.style.setProperty("--y", (-10 + azar(n, galeria.i, 2) * 34).toFixed(0) + "px");
  el.style.setProperty("--rot", (-32 + azar(n, galeria.i, 3) * 64).toFixed(0) + "deg");
  $("sombreros").append(el);
}
function dibujarSombreros() {
  $("sombreros").innerHTML = "";
  const c = galeria.clips[galeria.i];
  for (let n = 0; n < c.mios; n++) agregarSombrero(n, false);
}
function actualizarSombreros() {
  const c = galeria.clips[galeria.i];
  const lleno = c.mios >= galeria.maximo;
  const btn = $("sombreroBtn");
  btn.disabled = lleno;
  btn.textContent = lleno ? `¡Sombrero completo! ${c.mios}/${galeria.maximo}` : `👒 Ponerle sombrero (${c.mios}/${galeria.maximo})`;
  $("sombreroTotal").textContent = c.total > 0 ? `Entre todos le pusieron ${c.total} 👒` : "Nadie le puso sombrero todavía";
}

function ponerSombrero() {
  const c = galeria.clips[galeria.i];
  if (c.mios >= galeria.maximo) return;
  c.mios++;
  c.total++;
  galeria.pendientes[c.video] = (galeria.pendientes[c.video] || 0) + 1;
  agregarSombrero(c.mios - 1, true);
  actualizarSombreros();
  // Los toques se juntan y se mandan al servidor de a poco
  clearTimeout(galeria.timer);
  galeria.timer = setTimeout(enviarSombreros, 600);
}

async function enviarSombreros() {
  if (!galeria) return;
  clearTimeout(galeria.timer);
  const g = galeria;
  const pendientes = g.pendientes;
  g.pendientes = {};
  for (const [video, cantidad] of Object.entries(pendientes)) {
    try {
      const r = await api("/sombrero", { metodo: "POST", cuerpo: { clip: video, cantidad } });
      const c = g.clips.find(x => x.video === video);
      if (c) {
        // Lo que ya se mandó + los toques nuevos que todavía no se enviaron (así el contador no retrocede si se toca rápido)
        const sinEnviar = g.pendientes[video] || 0;
        c.mios = Math.min(r.mios + sinEnviar, g.maximo);
        c.total = r.total + sinEnviar;
      }
    } catch (err) { /* si falla un envío no pasa nada grave: al volver a entrar se muestra lo que quedó guardado */ }
  }
  if (galeria === g) {
    // Si el servidor corrigió la cantidad, se redibuja el montón
    const c = g.clips[g.i];
    if ($("sombreros").children.length !== c.mios) dibujarSombreros();
    actualizarSombreros();
  }
}

async function empezar(isla) {
  $("avisoMapa").textContent = "";
  try {
    const r = await api("/ronda", { metodo: "POST", cuerpo: { isla: isla.id } });
    ronda = { rondaId: r.rondaId, preguntas: r.preguntas, isla };
    actual = r.preguntaActual || 0;
  } catch (err) {
    $("avisoMapa").textContent = err.message;
    await irAlMapa();
    $("avisoMapa").textContent = err.message;
    return;
  }
  resultadoFinal = null;
  $("islaTitulo").textContent = `${isla.emoji} ${isla.nombre}`;
  mostrar("quiz");
  mostrarPregunta();
}

function mostrarPregunta() {
  bloqueado = false;
  $("quizMsg").textContent = "";
  const p = ronda.preguntas[actual];
  $("counter").textContent = `Pregunta ${actual + 1} de ${ronda.preguntas.length}`;
  $("bar").style.width = (actual / ronda.preguntas.length * 100) + "%";
  $("question").textContent = p.q;

  const clip = $("clip");
  clip.pause();
  if (p.video) {
    clip.src = p.video;
    clip.classList.remove("hidden");
  } else {
    clip.removeAttribute("src");
    clip.load();
    clip.classList.add("hidden");
  }

  $("options").innerHTML = "";
  p.opciones.forEach((texto, i) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.textContent = texto;
    b.onclick = () => responder(i, b);
    $("options").append(b);
  });
}

async function responder(i, boton) {
  if (bloqueado) return;
  bloqueado = true;
  let r;
  try {
    r = await api("/responder", { metodo: "POST", cuerpo: { rondaId: ronda.rondaId, pregunta: actual, opcion: i } });
  } catch (err) {
    $("quizMsg").textContent = err.message;
    if (err.status === 404) setTimeout(irAlMapa, 1800); // la ronda venció
    else bloqueado = false;
    return;
  }
  // Solo marca la elegida; si falla, NO se revela la correcta
  boton.classList.add(r.acierto ? "correct" : "wrong");
  setTimeout(() => {
    if (r.terminada) { resultadoFinal = r.resultado; terminar(); return; }
    actual++;
    mostrarPregunta();
  }, 900);
}

/* ---------- Resultado ---------- */
async function terminar() {
  $("clip").pause();
  $("bar").style.width = "100%";
  const { aciertos, total, progreso } = resultadoFinal;
  $("score").textContent = `${aciertos} / ${total}`;

  const ratioIsla = aciertos / total;
  let emoji, nivel, texto;
  if (ratioIsla === 1)      { emoji = "👑"; nivel = "Rey de los Piratas"; texto = "¡Perfecto! Sabés todo de esta isla."; }
  else if (ratioIsla >= .7) { emoji = "🔥"; nivel = "Gran tripulante";    texto = "Muy bien, se nota que estás siempre en el stream."; }
  else if (ratioIsla >= .4) { emoji = "⚓"; nivel = "Marinero";           texto = "Vas bien, pero te faltan unos cuantos streams."; }
  else                      { emoji = "🌊"; nivel = "Polizón";            texto = "¡Bienvenido a bordo! Pasate más seguido por el stream."; }

  $("resEmoji").textContent = emoji;
  $("level").textContent = nivel;
  const aporte = progreso.porIsla[ronda.isla.id];
  if (aporte) texto += ` Esta isla aporta ${pct(aporte.aporte)}% de un máximo de ${pct(aporte.maximo)}%.`;
  if (progreso.ganoRol) texto += ` ¡Felicidades! Ganaste el rol ${info.rol}. En seguida se te dará, pasá captura del mapa.`;
  $("resText").textContent = texto;
  $("resTotal").textContent = `Progreso total: ${pct(progreso.porcentaje)}%` + (progreso.ganoRol ? "" : ` (necesitás superar el ${progreso.porcentajeParaRol}% para el rol ${info.rol})`);

  $("resPosicion").textContent = "";
  $("retryBtn").classList.add("hidden");
  mostrar("result");
  if (rolNuevo && window.celebrar) window.celebrar();

  // Actualizar progreso, intentos restantes y posición en la tabla
  try {
    yo = await api("/yo");
    const usados = (yo.islas[ronda.isla.id] || {}).intentos || 0;
    $("retryBtn").classList.toggle("hidden", usados >= info.intentosPorIsla);
    const datos = await cargarRanking();
    if (datos && datos.yo) $("resPosicion").textContent = `🏆 Vas en el puesto #${datos.yo.posicion} con ${datos.yo.puntos} ${datos.yo.puntos === 1 ? "punto" : "puntos"}`;
  } catch (err) { /* el resultado ya se guardó, esto es solo decoración */ }
}

$("mapaBtn").onclick = irAlMapa;
$("galeriaVolver").onclick = irAlMapa;
$("anteriorBtn").onclick = () => irAClip(-1);
$("siguienteBtn").onclick = () => irAClip(1);
$("sombreroBtn").onclick = ponerSombrero;
$("quizMapaBtn").onclick = async () => {
  if (bloqueado) return;
  $("clip").pause();
  await irAlMapa();
};
$("retryBtn").onclick = () => empezar(ronda.isla);

/* ---------- Inicio ---------- */
(async function iniciar() {
  try {
    info = await api("/info");
  } catch (err) {
    mostrar("entrada");
    $("entradaMsg").textContent = err.message;
    return;
  }
  actualizarCuenta();
  setInterval(actualizarCuenta, 1000);
  sesion = leerSesion();
  if (sesion && sesion.token) await irAlMapa();
  else mostrar("entrada");
})();
