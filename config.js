// Configuración del servidor Nakamas.
module.exports = {
  puerto: Number(process.env.PORT) || 3000,

  preguntasPorIsla: 5,         // máximo de preguntas por ronda (si la isla tiene menos, usa todas)
  // Progreso total: cada isla principal vale lo mismo (con 4 islas, 25% cada una).
  // Una isla aporta (aciertos / preguntas de esa isla) x 25%. Las islas "bonus" no cuentan.
  porcentajeParaRol: 85,       // hay que SUPERAR este porcentaje total (mayor a 85%) para ganar el rol
  rol: "Temporada2026",            // nombre del rol de Discord que se gana
  intentosPorIsla: 1,          // cuántas veces puede jugar cada persona cada isla (1 = una sola oportunidad)
  claveAdmin: "",              // en Vercel la clave va en la variable de entorno ADMIN_KEY (no la escribas acá)
  // Dirección donde están los videos (GitHub Pages), terminada en "/". Si queda vacío, se usan los de public/clips/.
  // Las rutas de preguntas.js ("clips/sustos/x.mp4") se buscan acá como "sustos/x.mp4".
  clipsBase: "https://benitezignacio46.github.io/nakamas-clips/",
  maxSombreros: 60,            // máximo de sombreros 👒 que cada persona puede ponerle a cada clip
  rankingTop: 20,              // cuántas personas se muestran en la tabla de posiciones
  limiteSolicitudesPorMinuto: 120, // freno básico contra abuso, por IP
  fechaAnoNuevo: "2027-01-01T00:00:00-03:00", // cuenta regresiva (hora de Argentina)

  // Las "islas" son las categorías. El "id" tiene que ser IGUAL al campo
  // "categoria" que se usa en preguntas.js.
  // galeria: true = isla de solo ver clips (sin preguntas, puntaje ni intentos). De sus entradas en preguntas.js solo se usan "q" (título) y "video".
  // bonus: true = isla extra: se desbloquea al completar las demás y NO cuenta para el porcentaje.
  islas: [
    { id: "Sara",      emoji: "🦊", nombre: "Isla de Sara",       descripcion: "Gustos, datos y manías de Sara_Lynx" },
    { id: "Comunidad", emoji: "🏴‍☠️", nombre: "Isla Nakamas",       descripcion: "Lyri, Senna, Var y toda la tripulación" },
    { id: "Clips",     emoji: "🎬", nombre: "Isla de los Sustos", descripcion: "Mirá el clip y adiviná el juego" },
    { id: "Stream",    emoji: "📺", nombre: "Isla del Stream",    descripcion: "Todo lo que pasó en el canal" },
    { id: "Risas",     emoji: "🌍", nombre: "Isla de las Risas",  descripcion: "Vivamos los momento mas gracioso de los streams", bonus: true, galeria: true }
  ]
};
