// Conexión a la base de datos (Turso / libSQL, que es SQLite en la nube).
// - En Vercel: definí TURSO_DATABASE_URL y TURSO_AUTH_TOKEN.
// - En tu compu: si no están definidas, usa el archivo local data/nakamas.db.

const fs = require("fs");
const path = require("path");
const { createClient } = require("@libsql/client");

let url = process.env.TURSO_DATABASE_URL;
if (!url) {
  if (process.env.VERCEL) {
    throw new Error("Falta la variable de entorno TURSO_DATABASE_URL (la base de datos). Ver README.");
  }
  fs.mkdirSync(path.join(__dirname, "data"), { recursive: true });
  url = "file:" + path.join(__dirname, "data", "nakamas.db");
}

const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

// Crea las tablas si no existen. Se ejecuta una sola vez por instancia.
let lista = null;
function iniciar() {
  if (!lista) {
    lista = db.batch([
      `CREATE TABLE IF NOT EXISTS jugadores (
         id         INTEGER PRIMARY KEY AUTOINCREMENT,
         nombre     TEXT NOT NULL UNIQUE COLLATE NOCASE,
         token_hash TEXT NOT NULL,
         creado     INTEGER NOT NULL
       )`,
      `CREATE TABLE IF NOT EXISTS resultados (
         jugador_id  INTEGER NOT NULL REFERENCES jugadores(id),
         isla        TEXT NOT NULL,
         mejor       INTEGER NOT NULL DEFAULT 0,
         total       INTEGER NOT NULL DEFAULT 0,
         intentos    INTEGER NOT NULL DEFAULT 0,
         completadas INTEGER NOT NULL DEFAULT 0,
         ganado      INTEGER NOT NULL DEFAULT 0,
         reclamado   INTEGER NOT NULL DEFAULT 0,
         discord     TEXT,
         actualizado INTEGER NOT NULL DEFAULT 0,
         PRIMARY KEY (jugador_id, isla)
       )`,
      // Sombreros que cada persona le puso a cada clip de la isla de solo ver
      `CREATE TABLE IF NOT EXISTS sombreros (
         jugador_id INTEGER NOT NULL REFERENCES jugadores(id),
         clip       TEXT NOT NULL,
         cantidad   INTEGER NOT NULL DEFAULT 0,
         PRIMARY KEY (jugador_id, clip)
       )`,
      // Qué respondió cada persona en cada pregunta (solo lo ve el panel admin)
      `CREATE TABLE IF NOT EXISTS respuestas_log (
         id         INTEGER PRIMARY KEY AUTOINCREMENT,
         jugador_id INTEGER NOT NULL,
         isla       TEXT NOT NULL,
         pregunta   TEXT NOT NULL,
         video      TEXT,
         elegida    TEXT NOT NULL,
         correcta   TEXT NOT NULL,
         acierto    INTEGER NOT NULL,
         fecha      INTEGER NOT NULL
       )`,
      `CREATE INDEX IF NOT EXISTS idx_log_jugador ON respuestas_log (jugador_id)`,
      `CREATE TABLE IF NOT EXISTS roles (
         jugador_id INTEGER PRIMARY KEY REFERENCES jugadores(id),
         discord    TEXT,
         fecha      INTEGER NOT NULL
       )`,
      // Rondas en curso. Antes vivían en memoria; en Vercel cada pedido puede caer en una
      // función distinta, así que se guardan acá (con las respuestas correctas, que nunca salen del servidor).
      `CREATE TABLE IF NOT EXISTS rondas (
         id         TEXT PRIMARY KEY,
         jugador_id INTEGER NOT NULL,
         isla       TEXT NOT NULL,
         preguntas  TEXT NOT NULL,
         respuestas TEXT NOT NULL,
         aciertos   INTEGER NOT NULL DEFAULT 0,
         creada     INTEGER NOT NULL
       )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_ronda_jugador_isla ON rondas (jugador_id, isla)`
    ], "write").catch(e => { lista = null; throw e; });
  }
  return lista;
}

module.exports = { db, iniciar };