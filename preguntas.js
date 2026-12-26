// Este archivo vive en el SERVIDOR: los jugadores nunca reciben la respuesta correcta.
//
// Cada pregunta tiene:
//   categoria: "Sara", "Comunidad", "Clips", "Stream" o "Risas" (se muestra arriba de la pregunta)
//   q:         el texto de la pregunta
//   opciones:  las 4 respuestas posibles
//   correcta:  el número de la opción correcta, empezando desde 0
//              (0 = primera, 1 = segunda, 2 = tercera, 3 = cuarta)
//   video:     (opcional) ruta de un clip dentro de la carpeta "clips", ej: "clips/susto1.mp4" (el archivo va en public/clips/)
//
// Las opciones se mezclan solas al jugar, así que el orden acá no importa.

// PLANTILLA para agregar una pregunta nueva (copiala dentro de su isla, entre las demás):
//
//   {
//     categoria: "Sara",
//     q: "¿Escribí acá la pregunta?",
//     opciones: ["Correcta", "Incorrecta", "Incorrecta", "Incorrecta"],
//     correcta: 0, // número de la opción correcta (0 = primera, 1 = segunda...)
//   },
//
// El comentario que va después de "correcta" (→ ...) es solo una ayuda para leer: si cambiás la respuesta, cambialo también.

module.exports = [

  // ===== SOBRE SARA_LYNX =====
  {
    categoria: "Sara",
    q: "¿Cuál es el color favorito de Sara_Lynx?",
    opciones: ["Violeta", "Azul", "Negro", "Celeste"],
    correcta: 1, // → Azul
  },

  {
    categoria: "Sara",
    q: "¿Cuál es el personaje con el que se siente identificada?",
    opciones: ["Luffy", "Goku", "Rengoku", "Ace"],
    correcta: 0, // → Luffy
  },

  {
    categoria: "Sara",
    q: "¿Cuál fue el juego favorito de Sara_Lynx este año?",
    opciones: ["Minecraft", "Phasmophobia", "Dead by Daylight", "Valorant"],
    correcta: 2, // → Dead by Daylight
  },

  {
    categoria: "Sara",
    q: "¿Qué día del mes cumple años Sara_Lynx?",
    opciones: ["3", "14", "21", "11"],
    correcta: 3, // → 11
  },

  {
    categoria: "Sara",
    q: "¿Cual es el streamer que la motivo a empezar?",
    opciones: ["SantyPa10", "Robleis", "DR4KU", "Rubius"],
    correcta: 0, // → SantyPa10
  },

  {
    categoria: "Sara",
    q: "¿Qué bebida toma casi siempre mientras juega?",
    opciones: ["Mate", "Café", "Té helado", "Agua"],
    correcta: 3, // → Agua
  },

  {
    categoria: "Sara",
    q: "¿Qué juego le hace perder más los nervios?",
    opciones: ["Counter-Strike 2", "Dead by Daylight", "Phasmophobia", "Valorant"],
    correcta: 0, // → Counter-Strike 2
  },

  {
    categoria: "Sara",
    q: "¿Qué animal mitológico es su favorito?",
    opciones: ["Unicornio", "Dragón", "Fenix", "Hipogrifo"],
    correcta: 1, // → Dragón
  },

  {
    categoria: "Sara",
    q: "¿Qué colecciona Sara?",
    opciones: ["Figuras", "Fotos de Clari", "Tazas", "Chamuyos de Rochi"],
    correcta: 2, // → Tazas
  },

  {
    categoria: "Sara",
    q: "¿Cual es el dulce favorito de Sara?",
    opciones: ["Butter Toffes", "Pico Dulce", "Mogul", "Tita"],
    correcta: 0, // → Butter Toffes
  },

  {
    categoria: "Sara",
    q: "¿Qué tipos de personas no soporta Sara?",
    opciones: ["Los mentirosos", "Los impuntuales", "Los que hablan fuerte", "Los que interrumpen"],
    correcta: 0, // → Los mentirosos 
  },

  {
    categoria: "Sara",
    q: "¿Qué géneros de películas prefiere Sara?",
    opciones: ["Terror", "Comedia", "Romance", "Documental"],
    correcta: 1, // → Comedia 
  },

  {
    categoria: "Sara",
    q: "¿Cuál sería el plan ideal de Sara para un día libre?",
    opciones: ["Jugar todo el día", "Salir con amigos", "Ver películas y series", "Dormir hasta tarde"],
    correcta: 0, // → Jugar todo el día  
  },

////
// {
//    categoria: "Sara",
//    q: "¿Qué comida podría comer Sara todos los días?",
//    opciones: ["Pizza", "Milanesa con papas", "Fideos", "Hamburguesas"],
//    correcta: 1, // → Milanesa con papas  
// },
////
//  {
//    categoria: "Sara",
//    q: "¿Qué tipo de música (o qué grupos) escucha habitualmente Sara?",
//    opciones: ["Rock", "Pop", "Cumbia", "Openings de anime"],
//    correcta: 3, // → Openings de anime  · ⚠ REVISAR: respuesta de ejemplo
//  },

  {
    categoria: "Sara",
    q: "¿Qué se prepararía Sara para tomar en stream?",
    opciones: ["Té", "Café", "Mate", "Chocolatada"],
    correcta: 3, // → Chocolatada
  },

  {
    categoria: "Sara",
    q: "¿Qué lugar del mundo le gustaría conocer a Sara?",
    opciones: ["Japón", "Italia", "Nueva York", "Islandia"],
    correcta: 0, // → Japón  
  },

  {
    categoria: "Sara",
    q: "¿Qué frase repite constantemente Sara?",
    opciones: ["Ay, no puede ser", "Bueno, gente", "Dale que se puede", "No pasa nada"],
    correcta: 1, // → Bueno, gente  ·   
  },

  {
    categoria: "Sara",
    q: "¿Qué tipo de juegos juega Sara aparte de los de terror?",
    opciones: ["Aventura", "Shooter", "Estrategia", "Simuladores"],
    correcta: 1, // → Aventura 
  },

  // =========================== SOBRE LA COMUNIDAD  ==============================
  {
    categoria: "Comunidad",
    q: "¿Cuál es el juego favorito de Shiiny?",
    opciones: ["Genshin Impact", "Subnautica", "Lethal Company", "Marvel Rivals"],
    correcta: 1, // → Subnautica
  },

  {
    categoria: "Comunidad",
    q: "¿Qué hace Senna en la comunidad?",
    opciones: ["Modera el chat", "Hace los clips", "Trae Vacas", "Edita los videos"],
    correcta: 2, // → Trae Vacas
  },

  {
    categoria: "Comunidad",
    q: "¿Cuál es la frase típica de TheVar en el chat?",
    opciones: ["F en el chat", "Auspicia SancorSeguros", "Ya fue", "Otra más"],
    correcta: 1, // → Auspicia SancorSeguros
  },

  {
    categoria: "Comunidad",
    q: "¿Cómo se llama la comunidad de Sara_Lynx?",
    opciones: ["Los Cracks", "La Familia", "Los Pixeles", "Nakamas"],
    correcta: 3, // → Nakamas
  },

  {
    categoria: "Comunidad",
    q: "¿Quien es el primer Mod del canal ?",
    opciones: ["Clari", "Shiiny", "Mind", "Ignacio"],
    correcta: 0, // → Clari
  },

  {
    categoria: "Comunidad",
    q: "¿Que palabra usa Sara para referirse a su comunidad?",
    opciones: ["Familia", "Amigos", "Compañeros", "Equipo"],
    correcta: 0, // → Familia
  },

  {
    categoria: "Comunidad",
    q: "¿Cual es el amorio de Clari?",
    opciones: ["RochiPochi", "Lyriana", "Ticiana", "La Gatita"],
    correcta: 0, // → RochiPochi
  },

  {
    categoria: "Comunidad",
    q: "¿Cuantos moderadores hay en la comunidad?",
    opciones: ["3", "4", "5", "6"],
    correcta: 1, // → 4
  },

  {
    categoria: "Comunidad",
    q: "¿Cual es el evento que arranco y nunca termino?",
    opciones: ["Halloween", "Plague Tale Inocent", "Howarts Legacy", "Bye Sweet Carole"],
    correcta: 2, // → Howarts Legacy
  },

  {
    categoria: "Comunidad",
    q: "¿Que se le dice cuando nos roba puntos?",
    opciones: ["ChiquiSara", "Chorra", "Sara Ladrona", "Sara Ratera"],
    correcta: 0, // → ChiquiSara
  },

  {
    categoria: "Comunidad",
    q: "¿Qué compañeros de equipo elegiría Sara para una partida difícil en Fortnite?",
    opciones: ["Clari y Shiiny", "Lyriana y Gatita", "Ignacio y Mind", "Camm y The Var"],
    correcta: 0, // → Clari y Shiiny
  },

  {
    categoria: "Comunidad",
    q: "¿Quién es más probable que genere polémica en el chat hoy?",
    opciones: ["TheVar", "Senna", "Clari", "Kanafin"],
    correcta: 3, // → Kanafin  
  },

  {
    categoria: "Comunidad",
    q: "¿Quién siempre deja la viu?",
    opciones: ["Senna", "CasiCasi", "Ignacio", "Lyriana"],
    correcta: 1, // → CasiCasi  
  },

  {
    categoria: "Comunidad",
    q: "¿Quién siempre suele tirar comentarios inesperados?",
    opciones: ["Senna", "TheVar", "Mind", "Clari"],
    correcta: 1, // → TheVar  · ejemplo
  },

  {
    categoria: "Comunidad",
    q: "¿Quién es más probable que se quede hasta el final del stream, incluso siguiéndola en Discord?",
    opciones: ["Clari", "Shiiny", "Lyriana", "Mind"],
    correcta: 1, // → Shiiny  
  },

  {
    categoria: "Comunidad",
    q: "¿Quién sería el líder o jefe ante una expedición urbana (que no sea Sara)?",
    opciones: ["Clari", "RochiPochi", "Shiiny", "Ignacio"],
    correcta: 1, // → RochiPochi
  },

  {
    categoria: "Comunidad",
    q: "¿Quién está al mando verdaderamente en la comunidad?",
    opciones: ["Clari", "Sara", "Mind", "Ignacio"],
    correcta: 0, // → Clari 
  },

  {
    categoria: "Comunidad",
    q: "¿Quién es súper fan de los animales del mar, más específicamente las orcas?)",
    opciones: ["Lyriana", "Clari", "Shiiny", "Senna"],
    correcta:2, // → Shiiny
  },

  {
    categoria: "Comunidad",
    q: "¿Quién arrancó el reto de las horas del Discord?",
    opciones: ["Tamal", "CasiCasi", "Ignacio", "Zacckk"],
    correcta: 0, // → Tamal 
  },

  {
    categoria: "Comunidad",
    q: "A parte de Shiiny, ¿quién farmeó horas streameando en Discord?",
    opciones: ["Lyriana", "Clari", "Senna", "TheVar"],
    correcta: 0, // → Lyriana 
  },


  // ===== CLIPS (se muestra un video y hay que adivinar el juego) =====
{
  categoria: "Clips",
  q: "¿De qué juego es este susto?",
  video: "clips/sustos/Can I Come io.mp4",
  opciones: ["Can I Come io", "Resident Evil", "Outlast", "Lethal Company"],
  correcta: 0, // → Can I Come io
},

{
  categoria: "Clips",
  q: "¿De qué juego es este momento?",
  video: "clips/sustos/Madison.mp4",
  opciones: ["Phasmophobia", "MADiSON", "Dead by Daylight", "Content Warning"],
  correcta: 1, // → MADiSON
},

{
  categoria: "Clips",
  q: "¿De qué juego es este susto?",
  video: "clips/sustos/Paroxysm1.mp4",
  opciones: ["Paroxysm", "Outlast", "Five Nights at Freddy's", "Amnesia"],
  correcta: 0, // → Paroxysm
},

{
  categoria: "Clips",
  q: "¿De qué juego es este momento?",
  video: "clips/sustos/Paroxysm2.mp4",
  opciones: ["Resident Evil", "Lethal Company", "Paroxysm", "Dark Souls"],
  correcta: 2, // → Paroxysm
},

{
  categoria: "Clips",
  q: "¿De qué juego es este susto?",
  video: "clips/sustos/Silent Still1.mp4",
  opciones: ["Silent Hill", "Silent Still", "Layers of Fear", "Little Nightmares"],
  correcta: 1, // → Silent Still
},

{
  categoria: "Clips",
  q: "¿De qué juego es este momento?",
  video: "clips/sustos/Silent Still2.mp4",
  opciones: ["Silent Still", "Alan Wake", "Outlast", "The Mortuary Assistant"],
  correcta: 0, // → Silent Still
},

  // ===== SOBRE EL STREAM =====
  {
    categoria: "Stream",
    q: "¿Cuál fue el primer juego que se jugó en el canal?",
    opciones: ["Minecraft", "Among Us", "Fortnite", "Dead by Daylight"],
    correcta: 3, // → Dead by Daylight
  },

  {
    categoria: "Stream",
    q: "¿Como pide la comunidad que los salude?",
    opciones: ["¡Hola, hola!", "Con un beso", "Con las dos manos", "Con susurro"],
    correcta: 2, // → Con las dos manos
  },

  {
    categoria: "Stream",
    q: "¿En qué día de la semana NO habia stream?",
    opciones: ["Lunes", "Jueves", "Sábado", "Domingo"],
    correcta: 1, // → Jueves
  },

  {
    categoria: "Stream",
    q: "¿Cómo se llama el bot del chat?",
    opciones: ["StreamBot", "Pixel", "Nightbot", "Botrix"],
    correcta: 3, // → Botrix
  },

  {
    categoria: "Stream",
    q: "¿Cual fue el género más jugado del año?",
    opciones: ["Terror", "Aventura", "Estrategia", "Simulación"],
    correcta: 0, // → Terror
  },

  {
    categoria: "Stream",
    q: "¿Que suele decir cuando empieza Stream Sara?",
    opciones: ["Buenas buenas", "Hola gente", "Saluda con las dos manos", "Bienvenidos"],
    correcta: 0, // → Buenas buenas
  },

  {
    categoria: "Stream",
    q: "¿Qué emote se usa más en el chat?",
    opciones: ["Corazón", "Risa", "Fuego", "Aplausos"],
    correcta: 3, // → Aplausos
  },

  {
    categoria: "Stream",
    q: "¿Qué día se conseguio el verificado?",
    opciones: ["11", "15", "17", "19"],
    correcta: 2, // → 17
  },

  {
    categoria: "Stream",
    q: "¿Cuántas horas es el promedio del IRL en el stream?",
    opciones: ["4 hora", "3 horas", "5 horas", "6 horas"],
    correcta: 1, // → 3 horas 
  },
  {
    categoria: "Stream",
    q: "¿Qué elemento identifica al canal?",
    opciones: ["El lince", "La luna", "La Nutria", "El zorro"],
    correcta: 2, // → La Nutria 
  },

  // ===== MOMENTOS GRACIOSOS =====
  // Esta isla es solo para VER clips: de cada una solo importan "q" (el título que se muestra) y "video".
  // Las "opciones" y "correcta" de esta sección no se usan.
  {
    categoria: "Risas",
    q: "Racistada Historica",
    video: "clips/risa/Ahivalastreamer.mp4",
    opciones: ["Phasmophobia", "Resident Evil", "Outlast", "Lethal Company"],
    correcta: 0, // → Phasmophobia
  },

  {
    categoria: "Risas",
    q: "A contraReloj",
    video: "clips/risa/Among.mp4",
    opciones: ["Five Nights at Freddy's", "Dead by Daylight", "Content Warning", "Dark Souls"],
    correcta: 2, // → Content Warning
  },

  {
    categoria: "Risas",
    q: "LAURA",
    video: "clips/risa/Aura.mp4",
    opciones: ["Phasmophobia", "Resident Evil", "Outlast", "Lethal Company"],
    correcta: 0, // → Phasmophobia
  },

  {
    categoria: "Risas",
    q: "Canto antes de Tiempo",
    video: "clips/risa/Champions.mp4",
    opciones: ["Five Nights at Freddy's", "Dead by Daylight", "Content Warning", "Dark Souls"],
    correcta: 2, // → Content Warning
  },

  {
    categoria: "Risas",
    q: "Con amigos asi para que enemigos",
    video: "clips/risa/Dr4ku.mp4",
    opciones: ["Phasmophobia", "Resident Evil", "Outlast", "Lethal Company"],
    correcta: 0, // → Phasmophobia
  },

  {
    categoria: "Risas",
    q: "Gamer del Año",
    video: "clips/risa/secae.mp4",
    opciones: ["Five Nights at Freddy's", "Dead by Daylight", "Content Warning", "Dark Souls"],
    correcta: 2, // → Content Warning
  },

  {
    categoria: "Risas",
    q: "Gano una botella",
    video: "clips/risa/Semojo.mp4",
    opciones: ["Phasmophobia", "Resident Evil", "Outlast", "Lethal Company"],
    correcta: 0, // → Phasmophobia
  },

  {
    categoria: "Risas",
    q: "Llama al 135",
    video: "clips/risa/SeNosVa.mp4",
    opciones: ["Five Nights at Freddy's", "Dead by Daylight", "Content Warning", "Dark Souls"],
    correcta: 2, // → Content Warning
  },

  {
    categoria: "Risas",
    q: "Corazon roto",
    video: "clips/risa/Sufrimiento.mp4",
    opciones: ["Phasmophobia", "Resident Evil", "Outlast", "Lethal Company"],
    correcta: 0, // → Phasmophobia
  },
]