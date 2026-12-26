# Nakamas · Trivia de Sara_Lynx (versión para Vercel)

Misma trivia de siempre (islas, 25% por isla, rol Temporada2026 al superar el 85%, isla bonus de Risas con sombreros, tabla de posiciones),
adaptada para publicarse en **Vercel**.

## Qué cambió respecto a la versión local
| Antes | Ahora (Vercel) |
|---|---|
| Base SQLite en un archivo (`data/nakamas.db`) | Base **Turso** (SQLite en la nube) en `db.js`. En tu compu, sin configurar nada, sigue usando un archivo local. |
| Rondas en curso en memoria | Se guardan en la base (tabla `rondas`), porque en Vercel cada pedido puede caer en una función distinta. |
| `server.js` hacía todo | `app.js` tiene la API, `api/index.js` es la entrada en Vercel y `server.js` solo sirve para probar en tu compu. |
| Clave del admin en `config.js` | Variable de entorno `ADMIN_KEY`. |

La página (`public/`), las preguntas (`preguntas.js`) y las reglas (`config.js`) funcionan igual.

## Probarlo en tu compu
1. `npm install`
2. `ADMIN_KEY=jorge npm start` (en Windows PowerShell: `$env:ADMIN_KEY="jorge"; npm start`)
3. Abrí http://localhost:3000 (panel: http://localhost:3000/jorge.html)

Sin configurar la base, usa el archivo `data/nakamas.db`. Para probar con Turso, copiá `.env.example` y completá los datos.

## Publicarlo en Vercel, paso a paso
**1. Crear la base de datos (Turso)**
- Creá una cuenta en turso.tech e instalá su programa de línea de comandos (`turso`).
- `turso db create nakamas`
- `turso db show nakamas --url` → copiá la dirección (empieza con `libsql://`)
- `turso db tokens create nakamas` → copiá el token
Las tablas se crean solas la primera vez que alguien entra.

**2. Subir el proyecto a GitHub**
Subí esta carpeta (puede ser un repositorio privado). El archivo `.gitignore` ya evita subir `node_modules`, `.env` y las bases locales.
No pongas claves en `config.js`.

**3. Importar en Vercel**
- vercel.com → *Add New → Project* → elegí el repositorio.
- *Framework Preset*: **Other** (el `vercel.json` ya indica qué hacer).
- En *Environment Variables* cargá:
  - `TURSO_DATABASE_URL` = la dirección `libsql://...`
  - `TURSO_AUTH_TOKEN` = el token
  - `ADMIN_KEY` = una clave larga y difícil (es la del panel de administración)
- *Deploy*.

**4. Verificar**
- Abrí `https://TU-PROYECTO.vercel.app/api/info`: tiene que mostrar un JSON con las islas.
- Entrá a la página, jugá una isla y mirá la tabla.
- Panel: `https://TU-PROYECTO.vercel.app/jorge.html` (para reiniciar y moderar; pide `ADMIN_KEY`).

Si `/api/info` da error, mirá *Deployments → Logs* en Vercel: lo más común es una variable mal copiada.

## Cosas a tener en cuenta
- **Antes de abrirlo a la comunidad:** entrá al panel y apretá *Reiniciar todo* para borrar los datos de prueba.
- **Límite de pedidos:** el freno por IP del código funciona por función, así que frena poco. Para algo más firme, usá las reglas de rate limit del Firewall de Vercel.
- **Videos:** NO van en este proyecto (pesan más que el límite de Vercel). Están en el repositorio `nakamas-clips` publicado con GitHub Pages, y `clipsBase` en `config.js` apunta ahí. Una ruta de `preguntas.js` como `clips/sustos/Madison.mp4` se busca en `clipsBase + "sustos/Madison.mp4"`. Los nombres de archivo tienen que coincidir EXACTO (mayúsculas incluidas) con los del repositorio de videos. Si dejás `clipsBase` vacío, se usan los de `public/clips/` (para probar en tu compu).
- **Repositorio de videos público:** cualquiera con el link de un clip lo puede ver, incluidos los de la isla bonus.
- **Premio de Discord:** `entregarPremio` en `app.js` sigue simulada. El token del bot, cuando lo conectes, tiene que ir en una variable de entorno, nunca en el código.
- **Costos:** revisá los planes gratuitos actuales de Vercel y Turso antes de lanzar; cambian con el tiempo.
