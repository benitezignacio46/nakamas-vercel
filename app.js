// Trivia Nakamas: la API (Express). Se usa tanto en Vercel (api/index.js) como en tu compu (server.js).
// Valida las respuestas en el servidor y guarda los puntajes en la base de datos (db.js).

const express = require("express");
const crypto = require("crypto");
const CONFIG = require("./config");
const BANCO = require("./preguntas");
const { db, iniciar } = require("./db");

/* ---------- Utilidades ---------- */
const hash = t => crypto.createHash("sha256").update(String(t)).digest("hex");
const ahora = () => Date.now();
const NOMBRE_OK = /^[\p{L}\p{N}_. -]{2,20}$/u;
const VIDA_RONDA = 30 * 60 * 1000; // una ronda abandonada vence a los 30 minutos
const redondear = n => Math.round(n * 100) / 100;

function mezclar(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const islasConPreguntas = () =>
  CONFIG.islas
    .map(i => {
      const n = BANCO.filter(p => p.categoria === i.id).length;
      // En una isla "galeria" el número es la cantidad de clips (no se limita)
      return { ...i, preguntas: i.galeria ? n : Math.min(n, CONFIG.preguntasPorIsla) };
    })
    .filter(i => i.preguntas > 0);

// Dirección real de un video. Con CONFIG.clipsBase se buscan en otro sitio (GitHub Pages);
// "clips/sustos/x y.mp4" -> BASE + "sustos/x%20y.mp4". Sin clipsBase quedan como están (public/clips/).
function urlVideo(v) {
  if (!v) return null;
  const base = CONFIG.clipsBase;
  if (!base) return v;
  return base.replace(/\/?$/, "/") + v.replace(/^clips\//, "").split("/").map(encodeURIComponent).join("/");
}
const paraCliente = ({ q, video, opciones }) => ({ q, video: urlVideo(video), opciones });

// Atajos para la base de datos
const run = (sql, args = []) => db.execute({ sql, args });
async function todos(sql, args = []) {
  const r = await run(sql, args);
  return r.rows.map(fila => Object.fromEntries(r.columns.map((c, i) => [c, fila[i]])));
}
async function uno(sql, args = []) {
  return (await todos(sql, args))[0] || null;
}

// Entrega del premio. Por ahora es una SIMULACIÓN: acá se conecta con el bot de Discord.
async function entregarPremio({ jugador, rol, discord }) {
  console.log(`[premio] ${jugador} ganó el rol ${rol} -> usuario de Discord: ${discord}`);
  // Acá va la llamada a la API de Discord con el bot (el token va en una variable de entorno, nunca en el código).
}

/* ---------- App ---------- */
const app = express();
if (process.env.VERCEL || process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY) || 1);
app.use(express.json({ limit: "10kb" }));

// Freno básico por IP. OJO: en Vercel cada función tiene su propia memoria, así que esto frena poco.
// Para algo serio, usar las reglas de rate limit del panel de Vercel (Firewall).
const visitas = new Map();
setInterval(() => visitas.clear(), 60 * 1000).unref();

app.use("/api", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  try {
    await iniciar();
  } catch (e) {
    console.error("[db] error al iniciar:", e);
    return res.status(503).json({ error: "La base de datos no está disponible." });
  }
  const n = (visitas.get(req.ip) || 0) + 1;
  visitas.set(req.ip, n);
  if (n > CONFIG.limiteSolicitudesPorMinuto) return res.status(429).json({ error: "Demasiadas solicitudes, esperá un momento." });
  next();
});

async function jugadorDeToken(req) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!token) return null;
  return await uno("SELECT id, nombre FROM jugadores WHERE token_hash = ?", [hash(token)]);
}
async function auth(req, res, next) {
  const j = await jugadorDeToken(req);
  if (!j) return res.status(401).json({ error: "Sesión inválida. Volvé a entrar con tu nombre." });
  req.jugador = j;
  next();
}

async function estadoJugador(id) {
  const filas = await todos("SELECT isla, mejor, total, intentos, completadas, ganado, reclamado FROM resultados WHERE jugador_id = ?", [id]);
  const islas = {};
  let puntos = 0;
  for (const f of filas) {
    islas[f.isla] = { mejor: f.mejor, total: f.total, intentos: f.intentos, completadas: f.completadas, ganado: !!f.ganado, reclamado: !!f.reclamado };
    puntos += f.mejor;
  }
  return { islas, puntos };
}

// Progreso total en porcentaje. Cada isla principal vale lo mismo (con 4 islas, 25% cada una):
// aporta (aciertos / preguntas de esa isla) x peso. Las islas "bonus" no cuentan.
// Se calcula siempre acá, en el servidor, así no se puede falsificar.
function progresoDesdeFilas(filas, rolReclamado) {
  const principales = islasConPreguntas().filter(i => !i.bonus);
  const peso = principales.length ? 100 / principales.length : 0;
  const porIsla = {};
  let porcentaje = 0;
  for (const i of principales) {
    const f = filas.find(x => x.isla === i.id);
    const aporte = f && f.completadas > 0 && f.total > 0 ? (f.mejor / f.total) * peso : 0;
    porIsla[i.id] = { aporte: redondear(aporte), maximo: redondear(peso) };
    porcentaje += aporte;
  }
  return {
    porcentaje: redondear(porcentaje),
    porcentajeParaRol: CONFIG.porcentajeParaRol,
    ganoRol: porcentaje - CONFIG.porcentajeParaRol >= -1e-9, // llegar al porcentaje alcanza (>=); el 1e-9 evita errores de redondeo
    rolReclamado: !!rolReclamado,
    porIsla
  };
}
async function calcularProgreso(id) {
  const [filas, rol] = await Promise.all([
    todos("SELECT isla, mejor, total, completadas FROM resultados WHERE jugador_id = ?", [id]),
    uno("SELECT 1 AS x FROM roles WHERE jugador_id = ?", [id])
  ]);
  return progresoDesdeFilas(filas, rol);
}
// Lo mismo para varias personas con solo 2 consultas (para el ranking y el panel admin)
async function progresoDeMuchos(ids) {
  const mapa = new Map();
  if (ids.length === 0) return mapa;
  const marcas = ids.map(() => "?").join(",");
  const [filas, roles] = await Promise.all([
    todos(`SELECT jugador_id, isla, mejor, total, completadas FROM resultados WHERE jugador_id IN (${marcas})`, ids),
    todos(`SELECT jugador_id FROM roles WHERE jugador_id IN (${marcas})`, ids)
  ]);
  const conRol = new Set(roles.map(r => r.jugador_id));
  for (const id of ids) mapa.set(id, progresoDesdeFilas(filas.filter(f => f.jugador_id === id), conRol.has(id)));
  return mapa;
}

/* ---- Información general ---- */
app.get("/api/info", (req, res) => {
  res.json({
    islas: islasConPreguntas().map(({ id, emoji, nombre, descripcion, bonus, galeria, preguntas }) => ({ id, emoji, nombre, descripcion, bonus: !!bonus, galeria: !!galeria, preguntas })),
    preguntasPorIsla: CONFIG.preguntasPorIsla,
    intentosPorIsla: CONFIG.intentosPorIsla,
    porcentajeParaRol: CONFIG.porcentajeParaRol,
    rol: CONFIG.rol,
    fechaAnoNuevo: CONFIG.fechaAnoNuevo
  });
});

/* ---- Entrar con un nombre ---- */
app.post("/api/entrar", async (req, res) => {
  const nombre = String(req.body.nombre || "").trim().replace(/\s+/g, " ");
  if (!NOMBRE_OK.test(nombre)) {
    return res.status(400).json({ error: "El nombre debe tener entre 2 y 20 caracteres (letras, números, espacios, _ . -)." });
  }
  const token = typeof req.body.token === "string" ? req.body.token : "";
  const existente = await uno("SELECT id, nombre, token_hash FROM jugadores WHERE nombre = ?", [nombre]);
  if (existente) {
    if (token && hash(token) === existente.token_hash) return res.json({ nombre: existente.nombre, token });
    return res.status(409).json({ error: "Ese nombre ya está en uso. Elegí otro." });
  }
  const nuevo = crypto.randomBytes(24).toString("hex");
  try {
    await run("INSERT INTO jugadores (nombre, token_hash, creado) VALUES (?, ?, ?)", [nombre, hash(nuevo), ahora()]);
  } catch (e) {
    return res.status(409).json({ error: "Ese nombre ya está en uso. Elegí otro." });
  }
  res.json({ nombre, token: nuevo });
});

app.get("/api/yo", auth, async (req, res) => {
  const [estado, enCurso, progreso] = await Promise.all([
    estadoJugador(req.jugador.id),
    todos("SELECT isla FROM rondas WHERE jugador_id = ? AND creada >= ?", [req.jugador.id, ahora() - VIDA_RONDA]),
    calcularProgreso(req.jugador.id)
  ]);
  for (const r of enCurso) if (estado.islas[r.isla]) estado.islas[r.isla].enCurso = true;
  res.json({ nombre: req.jugador.nombre, ...estado, progreso });
});

// Las islas bonus se desbloquean al completar todas las principales
async function bonusDesbloqueada(jugadorId) {
  const hechas = new Set((await todos("SELECT isla FROM resultados WHERE jugador_id = ? AND completadas > 0", [jugadorId])).map(f => f.isla));
  return !islasConPreguntas().some(i => !i.bonus && !hechas.has(i.id));
}

/* ---- Isla de solo ver clips (galería) ---- */
app.get("/api/clips", auth, async (req, res) => {
  const isla = islasConPreguntas().find(i => i.id === req.query.isla && i.galeria);
  if (!isla) return res.status(404).json({ error: "Esa isla no existe." });
  if (isla.bonus && !(await bonusDesbloqueada(req.jugador.id))) {
    return res.status(403).json({ error: `Completá todas las otras islas para desbloquear la ${isla.nombre}.` });
  }
  const [misFilas, totFilas] = await Promise.all([
    todos("SELECT clip, cantidad FROM sombreros WHERE jugador_id = ?", [req.jugador.id]),
    todos("SELECT clip, SUM(cantidad) AS total FROM sombreros GROUP BY clip")
  ]);
  const mios = new Map(misFilas.map(f => [f.clip, f.cantidad]));
  const totales = new Map(totFilas.map(f => [f.clip, f.total]));
  const clips = BANCO.filter(p => p.categoria === isla.id && p.video)
    .map(p => ({ titulo: p.q, video: urlVideo(p.video), mios: mios.get(p.video) || 0, total: totales.get(p.video) || 0 }));
  res.json({ clips, maximo: CONFIG.maxSombreros });
});

// Poner sombreros a un clip. El cliente manda de a varios (los toques se juntan); el servidor respeta el máximo por persona.
app.post("/api/sombrero", auth, async (req, res) => {
  const pedido = req.body.clip;
  const clip = typeof pedido === "string" && BANCO.find(p => p.video && (p.video === pedido || urlVideo(p.video) === pedido) && islasConPreguntas().some(i => i.galeria && i.id === p.categoria));
  if (!clip) return res.status(404).json({ error: "Ese clip no existe." });
  const isla = islasConPreguntas().find(i => i.id === clip.categoria);
  if (isla.bonus && !(await bonusDesbloqueada(req.jugador.id))) return res.status(403).json({ error: "Esa isla todavía está bloqueada." });

  const max = CONFIG.maxSombreros;
  const k = req.body.cantidad;
  if (!Number.isInteger(k) || k < 1 || k > max) return res.status(400).json({ error: "Cantidad inválida." });

  await run(`INSERT INTO sombreros (jugador_id, clip, cantidad) VALUES (?, ?, MIN(?, ?))
             ON CONFLICT(jugador_id, clip) DO UPDATE SET cantidad = MIN(?, cantidad + ?)`,
    [req.jugador.id, clip.video, k, max, max, k]);
  const [m, t] = await Promise.all([
    uno("SELECT cantidad FROM sombreros WHERE jugador_id = ? AND clip = ?", [req.jugador.id, clip.video]),
    uno("SELECT SUM(cantidad) AS t FROM sombreros WHERE clip = ?", [clip.video])
  ]);
  res.json({ mios: m.cantidad, total: t.t });
});

/* ---- Empezar una ronda ---- */
app.post("/api/ronda", auth, async (req, res) => {
  const isla = islasConPreguntas().find(i => i.id === req.body.isla);
  if (!isla) return res.status(400).json({ error: "Esa isla no existe." });

  if (isla.galeria) return res.status(400).json({ error: "Esa isla es solo para ver clips." });
  if (isla.bonus && !(await bonusDesbloqueada(req.jugador.id))) {
    return res.status(403).json({ error: `Completá todas las otras islas para desbloquear la ${isla.nombre}.` });
  }

  // Limpiar rondas vencidas
  await run("DELETE FROM rondas WHERE creada < ?", [ahora() - VIDA_RONDA]);

  // Si ya hay una ronda en curso de esta isla, se retoma
  const activa = await uno("SELECT id, preguntas, respuestas FROM rondas WHERE jugador_id = ? AND isla = ?", [req.jugador.id, isla.id]);
  if (activa) {
    const preguntas = JSON.parse(activa.preguntas);
    const respuestas = JSON.parse(activa.respuestas);
    return res.json({
      rondaId: activa.id,
      preguntaActual: respuestas.findIndex(x => x === null),
      preguntas: preguntas.map(paraCliente)
    });
  }

  // El intento se gasta al empezar (así no se puede abandonar para espiar las preguntas).
  // La condición "intentos < max" hace que sea seguro aunque lleguen dos pedidos a la vez.
  const gasto = await run(
    `INSERT INTO resultados (jugador_id, isla, intentos) VALUES (?, ?, 1)
     ON CONFLICT(jugador_id, isla) DO UPDATE SET intentos = intentos + 1 WHERE intentos < ?`,
    [req.jugador.id, isla.id, CONFIG.intentosPorIsla]
  );
  if (gasto.rowsAffected !== 1) return res.status(403).json({ error: "Ya usaste tus intentos en esta isla." });

  const pool = BANCO.filter(p => p.categoria === isla.id);
  const preguntas = mezclar(pool).slice(0, CONFIG.preguntasPorIsla).map(p => {
    const opciones = mezclar(p.opciones);
    return { q: p.q, video: p.video || null, opciones, correcta: opciones.indexOf(p.opciones[p.correcta]) };
  });
  const id = crypto.randomBytes(12).toString("hex");
  await run("INSERT INTO rondas (id, jugador_id, isla, preguntas, respuestas, aciertos, creada) VALUES (?, ?, ?, ?, ?, 0, ?)",
    [id, req.jugador.id, isla.id, JSON.stringify(preguntas), JSON.stringify(preguntas.map(() => null)), ahora()]);

  res.json({
    rondaId: id,
    preguntaActual: 0,
    preguntas: preguntas.map(paraCliente)
  });
});

/* ---- Responder una pregunta ---- */
// Guarda qué eligió la persona (para que vos lo veas en /respuestas.html). Si falla, el juego sigue igual.
async function registrarRespuesta(jugadorId, isla, p, opcion, acierto) {
  try {
    await run(`INSERT INTO respuestas_log (jugador_id, isla, pregunta, video, elegida, correcta, acierto, fecha) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [jugadorId, isla, p.q, p.video || null, p.opciones[opcion], p.opciones[p.correcta], acierto ? 1 : 0, ahora()]);
  } catch (e) { console.error("[log respuestas]", e.message); }
}

app.post("/api/responder", auth, async (req, res) => {
  const fila = typeof req.body.rondaId === "string"
    ? await uno("SELECT * FROM rondas WHERE id = ? AND jugador_id = ? AND creada >= ?", [req.body.rondaId, req.jugador.id, ahora() - VIDA_RONDA])
    : null;
  if (!fila) return res.status(404).json({ error: "Esa ronda ya no existe." });

  const preguntas = JSON.parse(fila.preguntas);
  const respuestas = JSON.parse(fila.respuestas);
  const { pregunta, opcion } = req.body;
  if (!Number.isInteger(pregunta) || pregunta < 0 || pregunta >= preguntas.length) return res.status(400).json({ error: "Pregunta inválida." });
  if (!Number.isInteger(opcion) || opcion < 0 || opcion >= preguntas[pregunta].opciones.length) return res.status(400).json({ error: "Opción inválida." });
  if (respuestas[pregunta] !== null) return res.status(409).json({ error: "Ya respondiste esa pregunta." });

  respuestas[pregunta] = opcion;
  const acierto = opcion === preguntas[pregunta].correcta;
  const aciertos = fila.aciertos + (acierto ? 1 : 0);

  // Nunca se revela la respuesta correcta cuando se falla.
  const salida = { acierto, terminada: false };
  const terminada = respuestas.every(x => x !== null);

  if (!terminada) {
    // "AND respuestas = ?" evita que dos pedidos a la vez cuenten la misma pregunta dos veces
    const r = await run("UPDATE rondas SET respuestas = ?, aciertos = ? WHERE id = ? AND respuestas = ?",
      [JSON.stringify(respuestas), aciertos, fila.id, fila.respuestas]);
    if (r.rowsAffected !== 1) return res.status(409).json({ error: "Ya respondiste esa pregunta." });
    await registrarRespuesta(req.jugador.id, fila.isla, preguntas[pregunta], opcion, acierto);
  } else {
    const total = preguntas.length;
    const ts = ahora();
    // Todo o nada: guardar el resultado y cerrar la ronda en una sola operación.
    // El "EXISTS" asegura que, si llegan dos pedidos a la vez, solo uno cuente.
    const [guardado] = await db.batch([
      {
        sql: `UPDATE resultados SET
                completadas = completadas + 1,
                total       = CASE WHEN (? > mejor OR completadas = 0) THEN ? ELSE total END,
                actualizado = CASE WHEN (? > mejor OR completadas = 0) THEN ? ELSE actualizado END,
                mejor       = MAX(mejor, ?)
              WHERE jugador_id = ? AND isla = ?
                AND EXISTS (SELECT 1 FROM rondas WHERE id = ? AND respuestas = ?)`,
        args: [aciertos, total, aciertos, ts, aciertos, req.jugador.id, fila.isla, fila.id, fila.respuestas]
      },
      { sql: "DELETE FROM rondas WHERE id = ? AND respuestas = ?", args: [fila.id, fila.respuestas] }
    ], "write");
    if (guardado.rowsAffected !== 1) return res.status(409).json({ error: "Ya respondiste esa pregunta." });
    salida.terminada = true;
    await registrarRespuesta(req.jugador.id, fila.isla, preguntas[pregunta], opcion, acierto);
    salida.resultado = { aciertos, total, progreso: await calcularProgreso(req.jugador.id) };
  }
  res.json(salida);
});

/* ---- Reclamar el rol (se gana al superar el porcentaje total) ---- */
app.post("/api/reclamar", auth, async (req, res) => {
  const discord = String(req.body.discord || "").trim();
  if (discord.length < 2 || discord.length > 40 || /[\u0000-\u001f]/.test(discord)) {
    return res.status(400).json({ error: "Escribí un usuario de Discord válido." });
  }
  const progreso = await calcularProgreso(req.jugador.id);
  if (!progreso.ganoRol) {
    return res.status(403).json({ error: `Todavía no llegaste al ${CONFIG.porcentajeParaRol}% para ganar el rol ${CONFIG.rol}.` });
  }
  const marca = await run("INSERT INTO roles (jugador_id, discord, fecha) VALUES (?, ?, ?) ON CONFLICT(jugador_id) DO NOTHING",
    [req.jugador.id, discord, ahora()]);
  if (marca.rowsAffected !== 1) return res.status(409).json({ error: `Ya reclamaste el rol ${CONFIG.rol}.` });

  try {
    await entregarPremio({ jugador: req.jugador.nombre, rol: CONFIG.rol, discord });
    res.json({ ok: true });
  } catch (e) {
    await run("DELETE FROM roles WHERE jugador_id = ?", [req.jugador.id]);
    console.error("[premio] error:", e);
    res.status(502).json({ error: "No se pudo entregar el rol, probá de nuevo en un rato." });
  }
});

/* ---- Tabla de posiciones ---- */
app.get("/api/ranking", async (req, res) => {
  const filas = await todos(`
    SELECT j.id, j.nombre,
           SUM(r.mejor)  AS puntos,
           SUM(r.total)  AS posibles,
           COUNT(*)      AS islas,
           MAX(r.actualizado) AS ult
    FROM jugadores j JOIN resultados r ON r.jugador_id = j.id
    WHERE r.completadas > 0
    GROUP BY j.id
    ORDER BY puntos DESC, ult ASC, j.nombre ASC`);

  const yoJ = await jugadorDeToken(req);
  const idx = yoJ ? filas.findIndex(f => f.id === yoJ.id) : -1;
  const top = filas.slice(0, CONFIG.rankingTop);
  const ids = top.map(f => f.id);
  if (idx >= 0 && !ids.includes(filas[idx].id)) ids.push(filas[idx].id);
  const progresos = await progresoDeMuchos(ids);

  const forma = (f, i) => ({ posicion: i + 1, nombre: f.nombre, puntos: f.puntos, posibles: f.posibles, islas: f.islas, rol: progresos.get(f.id).ganoRol });
  res.json({
    jugadores: filas.length,
    ranking: top.map(forma),
    yo: idx >= 0 ? forma(filas[idx], idx) : null
  });
});

/* ---- Panel de administración ---- */
// Necesita una clave: la variable de entorno ADMIN_KEY (o "claveAdmin" en config.js, solo para probar en tu compu).
const fallosAdmin = new Map();
setInterval(() => fallosAdmin.clear(), 10 * 60 * 1000).unref();

function adminAuth(req, res, next) {
  const clave = process.env.ADMIN_KEY || CONFIG.claveAdmin;
  if (!clave) return res.status(503).json({ error: "El panel está desactivado: definí la variable ADMIN_KEY (o claveAdmin en config.js para probar en tu compu)." });
  if ((fallosAdmin.get(req.ip) || 0) >= 10) return res.status(429).json({ error: "Demasiados intentos fallidos. Esperá unos minutos." });
  if (hash(req.headers["x-admin-key"] || "") !== hash(clave)) {
    fallosAdmin.set(req.ip, (fallosAdmin.get(req.ip) || 0) + 1);
    return res.status(403).json({ error: "Clave incorrecta." });
  }
  next();
}

app.get("/api/admin/jugadores", adminAuth, async (req, res) => {
  const filas = await todos(`
    SELECT j.id, j.nombre, j.creado,
           COALESCE(SUM(r.mejor), 0)  AS puntos,
           COALESCE(SUM(r.intentos), 0) AS intentos
    FROM jugadores j LEFT JOIN resultados r ON r.jugador_id = j.id
    GROUP BY j.id ORDER BY puntos DESC, j.nombre ASC`);
  const progresos = await progresoDeMuchos(filas.map(f => f.id));
  res.json({
    jugadores: filas.map(({ id, ...f }) => {
      const p = progresos.get(id);
      return { ...f, porcentaje: p.porcentaje, ganoRol: p.ganoRol, rolReclamado: p.rolReclamado };
    })
  });
});

// Borra TODO: jugadores, puntajes e intentos. Para empezar de cero después de probar.
// Todas las respuestas, de la más nueva a la más vieja (hasta 5000)
app.get("/api/admin/respuestas", adminAuth, async (req, res) => {
  const filas = await todos(`SELECT l.id, j.nombre, l.isla, l.pregunta, l.video, l.elegida, l.correcta, l.acierto, l.fecha
                             FROM respuestas_log l JOIN jugadores j ON j.id = l.jugador_id
                             ORDER BY l.id DESC LIMIT 5000`);
  res.json({ respuestas: filas });
});

app.post("/api/admin/reiniciar", adminAuth, async (req, res) => {
  await db.batch([
    "DELETE FROM rondas", "DELETE FROM sombreros", "DELETE FROM respuestas_log", "DELETE FROM roles", "DELETE FROM resultados", "DELETE FROM jugadores"
  ], "write");
  console.log("[admin] Se reinició toda la trivia.");
  res.json({ ok: true });
});

app.delete("/api/admin/jugador/:nombre", adminAuth, async (req, res) => {
  const j = await uno("SELECT id FROM jugadores WHERE nombre = ?", [req.params.nombre]);
  if (!j) return res.status(404).json({ error: "No existe ese jugador." });
  await db.batch([
    { sql: "DELETE FROM rondas WHERE jugador_id = ?", args: [j.id] },
    { sql: "DELETE FROM sombreros WHERE jugador_id = ?", args: [j.id] },
    { sql: "DELETE FROM respuestas_log WHERE jugador_id = ?", args: [j.id] },
    { sql: "DELETE FROM roles WHERE jugador_id = ?", args: [j.id] },
    { sql: "DELETE FROM resultados WHERE jugador_id = ?", args: [j.id] },
    { sql: "DELETE FROM jugadores WHERE id = ?", args: [j.id] }
  ], "write");
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  if (err && err.type === "entity.parse.failed") return res.status(400).json({ error: "Solicitud inválida." });
  console.error(err);
  res.status(500).json({ error: "Error del servidor." });
});

module.exports = app;