/**
 * ============================================================================
 * CONFIGURACIÓN Y CONTENIDO DE LOS 24 DÍAS · CALENDARIO DE ADVIENTO
 * ============================================================================
 * Edita este archivo para personalizar nombres, dedicatorias, enlaces,
 * preguntas del mini-quiz y rutas de tus fotos, video o audio.
 */

window.CALENDARIO_CONFIG = {
  nombreDestinataria: "Mayhory Terraza",
  nombreCorto: "Mayhory",
  titulo: "24 días contigo",
  eyebrow: "Para Mayhory Terraza",
  subtitulo:
    "Cada regalo de este árbol guarda una carta, una cita, un vale o un recuerdo pensado especialmente para ti rumbo a Navidad.",
  edicion: "Para Mayhory · Dic",
  firma: "Con todo mi amor para ti, Mayhory ♥",
  // Si lo dejas en null, usa automáticamente el año actual.
  anioObjetivo: null,
  // Estructura fija de filas del árbol de Navidad (siempre en orden 1–24):
  // Copa superior (1, 2, 3, 4) + Copa inferior (3, 4, 5) + Tronco/Base (2)
  filasArbol: [1, 2, 3, 4, 3, 4, 5, 2]
};

/**
 * ============================================================================
 * MÚSICA DEL DÍA (1 canción diferente para cada uno de los 24 días)
 * ============================================================================
 * Por defecto cada día tiene su propia melodía navideña/romántica integrada
 * que suena de inmediato sin archivos extra.
 * Si quieres usar tus propios archivos MP3, coloca la ruta en `archivo`,
 * por ejemplo: archivo: "assets/audio/canciones/dia1.mp3"
 */
window.CANCIONES_POR_DIA = {
  1:  { titulo: "Noche de Paz", archivo: "" },
  2:  { titulo: "Jingle Bells", archivo: "" },
  3:  { titulo: "We Wish You a Merry Christmas", archivo: "" },
  4:  { titulo: "Campana sobre Campana", archivo: "" },
  5:  { titulo: "Abeto de Navidad (O Tannenbaum)", archivo: "" },
  6:  { titulo: "Deck the Halls", archivo: "" },
  7:  { titulo: "Joy to the World", archivo: "" },
  8:  { titulo: "Adeste Fideles", archivo: "" },
  9:  { titulo: "El Tamborilero", archivo: "" },
  10: { titulo: "Los Peces en el Río", archivo: "" },
  11: { titulo: "Hark! The Herald Angels Sing", archivo: "" },
  12: { titulo: "Mi Burrito Sabanero", archivo: "" },
  13: { titulo: "Away in a Manger", archivo: "" },
  14: { titulo: "Canon de Pachelbel", archivo: "" },
  15: { titulo: "Estrella de Belén", archivo: "" },
  16: { titulo: "O Little Town of Bethlehem", archivo: "" },
  17: { titulo: "The First Noel", archivo: "" },
  18: { titulo: "Vals de Fin de Año (Auld Lang Syne)", archivo: "" },
  19: { titulo: "Greensleeves (Qué Niño es Este)", archivo: "" },
  20: { titulo: "Ángeles Cantando Están", archivo: "" },
  21: { titulo: "Oh Santa Noche (O Holy Night)", archivo: "" },
  22: { titulo: "Claro de Luna · Caja Musical", archivo: "" },
  23: { titulo: "Hada de Azúcar (Cascanueces)", archivo: "" },
  24: { titulo: "Gran Final de Nochebuena", archivo: "" }
};

window.DIAS_ADVIENTO = [
  {
    dia: 1,
    tipo: "Digital / Carta",
    categoria: "recuerdo",
    formato: "carta",
    titulo: "Carta de bienvenida",
    resumen: "El motivo de esta página y lo que significa cerrar el año juntos.",
    parrafos: [
      "Quise empezar diciembre de una manera distinta: creando un pequeño rincón hecho solo para ti. Desde hoy y hasta el 24, cada mañana podrás abrir una puerta nueva y descubrir un detalle, una cita o un recuerdo pensado con cariño.",
      "Cerrar este año contigo es una de las cosas más bonitas que me llevo. Gracias por tu risa, por tu paciencia, por las conversaciones largas y por hacer que los días simples se sientan especiales.",
      "No hace falta correr ni adelantarse: disfrutemos cada día de este mes poquito a poco, juntos."
    ],
    cita: "«Veinticuatro pequeños motivos para recordarte lo feliz que me hace compartir la vida contigo.»",
    firma: "Bienvenida a nuestro diciembre ♥"
  },
  {
    dia: 2,
    tipo: "Cita (Comida)",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Vale por un desayuno o café juntos",
    resumen: "Invitación a algo calentito o a llevarte tu desayuno favorito.",
    parrafos: [
      "Las mañanas contigo siempre empiezan mejor. Hoy te toca elegir: salimos por un café calentito y algo rico, o te llevo tu desayuno favorito directo para consentirte sin apuros."
    ],
    vale: {
      codigo: "VALE-02",
      titulo: "Desayuno especial o cita de café",
      detalle: "Incluye tu bebida favorita, algo dulce o salado a elección y cero prisas para conversar.",
      validez: "Válido cualquier mañana o tarde que tú elijas"
    }
  },
  {
    dia: 3,
    tipo: "Digital / Música",
    categoria: "recuerdo",
    formato: "playlist",
    titulo: "Playlist personalizada",
    resumen: "Canciones dedicadas que me recuerdan a nosotros.",
    parrafos: [
      "Armé una pequeña selección de canciones que me hacen pensar en ti, en nuestros paseos y en la calma bonita que siento cuando estamos juntos. Ponla mientras estudias, descansas o cuando quieras sentir un abrazo a distancia."
    ],
    playlist: {
      nombre: "24 Días Contigo · Nuestra Banda Sonora",
      plataforma: "Spotify / YouTube",
      // Reemplaza este enlace con tu playlist real de Spotify o YouTube
      url: "https://open.spotify.com/",
      textoBoton: "Abrir playlist dedicada",
      canciones: [
        { titulo: "Canción 1 · La que me recuerda tu sonrisa", artista: "Edita en data/dias.js" },
        { titulo: "Canción 2 · Para nuestros paseos de tarde", artista: "Edita en data/dias.js" },
        { titulo: "Canción 3 · La de bailar en la cocina", artista: "Edita en data/dias.js" },
        { titulo: "Canción 4 · Para cerrar el año abrazados", artista: "Edita en data/dias.js" }
      ]
    }
  },
  {
    dia: 4,
    tipo: "Regalo pequeño",
    categoria: "recuerdo",
    formato: "regalo",
    titulo: "Tu dulce o chocolate favorito",
    resumen: "Un detalle dulce entregado en persona o escondido para ti.",
    parrafos: [
      "Hoy la sorpresa no está solo en la pantalla: hay algo dulce esperándote en el mundo real. Porque nadie merece quedarse sin su antojo favorito en diciembre."
    ],
    pistaFisica:
      "Revisa tu bolso/mochila hoy… o mírame con cara de «¿dónde está mi chocolate?» cuando nos veamos."
  },
  {
    dia: 5,
    tipo: "Cita (Casa)",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Noche de películas navideñas",
    resumen: "Tú eliges la película; yo me encargo de los snacks y las mantas.",
    parrafos: [
      "Plan oficial de invierno/diciembre en casa: luces suaves, mantas cómodas, snacks ricos y maratón de la película navideña (o clásica) que tú elijas sin derecho a quejas."
    ],
    vale: {
      codigo: "VALE-05",
      titulo: "Noche de cine navideño en casa",
      detalle: "Tú eliges la película (o las películas), yo preparo la canchita, los snacks y el mejor sitio en el sillón.",
      validez: "Válido cualquier noche de diciembre"
    }
  },
  {
    dia: 6,
    tipo: "Digital / Recuerdo",
    categoria: "recuerdo",
    formato: "foto",
    titulo: "Foto especial + historia",
    resumen: "Un momento nuestro guardado con lo que sentía ese día.",
    foto: {
      // Coloca tu foto en assets/fotos/dia6.jpg (si no existe aún, se muestra una ilustración cálida)
      src: "assets/fotos/dia6.jpg",
      pie: "Uno de mis momentos favoritos contigo ✨"
    },
    parrafos: [
      "Cada vez que veo esta foto vuelvo exactamente a ese instante. Me acuerdo de cómo me sentía ese día: tranquilo, afortunado y con una sonrisa que no me cabía en la cara.",
      "Es increíble cómo una sola imagen puede guardar tanta calidez. Gracias por regalarme recuerdos que siempre voy a querer mirar de nuevo."
    ]
  },
  {
    dia: 7,
    tipo: "Vale / Servicio",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Vale por un masaje de 20 minutos",
    resumen: "Sin apuros, música suave y ambiente totalmente relajado.",
    parrafos: [
      "Para esos días cansados en los que solo quieres desconectarte un rato. Este vale es 100% real, sin relojes apurados y con dedicación completa para consentirte."
    ],
    vale: {
      codigo: "VALE-07",
      titulo: "Masaje relajante de 20 minutos",
      detalle: "Espalda, hombros o cuello con música tranquila y cero distracciones. Garantía de relajación.",
      validez: "Canjeable cuando más lo necesites"
    }
  },
  {
    dia: 8,
    tipo: "Cita (Salida)",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Tarde de paseo y fotos",
    resumen: "Caminata por una zona iluminada, plaza o mirador.",
    parrafos: [
      "Me encanta caminar contigo sin prisa, ver las luces navideñas encenderse al atardecer y tomarnos fotos espontáneas que luego vamos a atesorar."
    ],
    vale: {
      codigo: "VALE-08",
      titulo: "Paseo al atardecer + sesión de fotos",
      detalle: "Caminata por un lugar bonito o iluminado, fotos juntos (y tuyas como fotógrafo oficial) y algo rico al paso.",
      validez: "Válido cualquier tarde libre"
    }
  },
  {
    dia: 9,
    tipo: "Digital / Juego",
    categoria: "recuerdo",
    formato: "quiz",
    titulo: "Mini-quiz de pareja",
    resumen: "Preguntas rápidas y divertidas sobre nosotros.",
    parrafos: [
      "¡Hora de jugar un poquito! Respondamos este mini-quiz sobre nosotros. No importa el puntaje final, porque contigo siempre gano (aunque si aciertas todas, te ganas un abrazo extra largo)."
    ],
    quiz: [
      {
        pregunta: "¿Cuál es mi plan favorito cuando tenemos una tarde libre juntos?",
        opciones: [
          "Cualquier plan mientras estemos riéndonos y conversando",
          "Quedarnos viendo el techo en silencio absoluto",
          "Hacer trámites en el banco"
        ],
        correcta: 0,
        explicacion: "¡Exacto! Lo mejor de cualquier plan siempre eres tú."
      },
      {
        pregunta: "¿Qué es lo primero que noto cuando te veo llegar?",
        opciones: [
          "La hora exacta en el reloj",
          "Tu sonrisa y la buena energía que traes contigo",
          "El clima del día"
        ],
        correcta: 1,
        explicacion: "Tu sonrisa siempre cambia por completo mi día."
      },
      {
        pregunta: "Si tuviéramos que elegir un antojo de emergencia, ¿qué nunca falla?",
        opciones: [
          "Algo dulce / postre rico compartido",
          "Agua tibia sin azúcar",
          "Una ensalada de lechuga sola"
        ],
        correcta: 0,
        explicacion: "Compartir un postre contigo siempre es buena idea."
      },
      {
        pregunta: "¿Cuántas ganas tengo de seguir sumando aventuras contigo el próximo año?",
        opciones: [
          "Un poquito",
          "Bastante",
          "Infinitas, ¡todas las del mundo!"
        ],
        correcta: 2,
        explicacion: "¡100% correcto! Lo mejor apenas está comenzando."
      }
    ]
  },
  {
    dia: 10,
    tipo: "Regalo pequeño",
    categoria: "recuerdo",
    formato: "regalo",
    titulo: "Media navideña o accesorio",
    resumen: "Algo abrigador o útil para acompañarte en tu día a día.",
    parrafos: [
      "Ya vamos por el día 10 y quise darte algo pequeño que puedas usar y llevar contigo. Cada vez que te lo pongas, acuérdate de que alguien piensa en ti con muchísimo cariño."
    ],
    pistaFisica:
      "¡Detalle físico desbloqueado! Hoy te entrego un pequeño accesorio abrigador para esta temporada."
  },
  {
    dia: 11,
    tipo: "Cita (Comida)",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Vale por tu antojo del día",
    resumen: "Postre, snack o comida que se te antoje en ese momento.",
    parrafos: [
      "Todos tenemos ese momento del día donde aparece un antojo impostergable. Hoy ese antojo corre oficialmente por mi cuenta."
    ],
    vale: {
      codigo: "VALE-11",
      titulo: "Antojo oficial del día",
      detalle: "Un postre, snack, bebida o comida que se te antoje al instante. Solo dilo y lo cumplimos.",
      validez: "Válido ante cualquier antojo urgente"
    }
  },
  {
    dia: 12,
    tipo: "Digital / Lista",
    categoria: "recuerdo",
    formato: "lista",
    titulo: "12 razones por las que me encantas",
    resumen: "Llegamos a la mitad del calendario con doce motivos sinceros.",
    parrafos: [
      "Hoy llegamos justo a la mitad de estos 24 días, así que quise detenerme a escribir 12 razones (de las muchísimas que hay) por las que me encantas tanto:"
    ],
    razones: [
      "La forma en que iluminas el lugar cuando te ríes de verdad.",
      "Cómo escuchas con atención incluso mis historias más largas.",
      "Tu calidez y la ternura con la que tratas a quienes quieres.",
      "Lo fácil que se vuelve ser yo mismo cuando estoy contigo.",
      "Tus ocurrencias espontáneas que me alegran cualquier día gris.",
      "La fuerza y las ganas que le pones a tus metas.",
      "El abrazo tuyo que automáticamente me quita el estrés.",
      "Los pequeños detalles en los que te fijas sin que nadie te lo pida.",
      "Cómo conviertes un paseo sencillo en mi mejor plan de la semana.",
      "Tu mirada cómplice cuando pensamos lo mismo al mismo tiempo.",
      "La paz que siento simplemente estando a tu lado en silencio.",
      "Que elegirte cada día se siente lo más natural y bonito del mundo."
    ]
  },
  {
    dia: 13,
    tipo: "Cita (Actividad)",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Tarde de juegos o manualidad",
    resumen: "Juego de mesa, cartas, dibujo o armar algo juntos.",
    parrafos: [
      "Dejemos un ratito las pantallas de lado para reírnos, competir sanamente o crear algo con nuestras manos. Tú eliges: juegos de mesa, cartas, pintar, armar un rompecabezas o alguna manualidad navideña."
    ],
    vale: {
      codigo: "VALE-13",
      titulo: "Tarde creativa o de juegos",
      detalle: "Partida de cartas, juego de mesa o tarde de dibujo/manualidad acompañada de música rica.",
      validez: "Válido cualquier tarde que quieras desconectar"
    }
  },
  {
    dia: 14,
    tipo: "Regalo pequeño",
    categoria: "recuerdo",
    formato: "regalo",
    titulo: "Carta escrita a mano",
    resumen: "Un sobre en papel entregado en persona.",
    parrafos: [
      "Aunque me encanta haber hecho esta página para ti, hay cosas que merecen tinta, papel y mi propia letra. Hoy hay un sobre físico pensado especialmente para ti."
    ],
    pistaFisica:
      "Pídeme hoy tu sobre cerrado: léelo con calma, porque cada palabra fue escrita pensando en ti."
  },
  {
    dia: 15,
    tipo: "Vale / Comodín",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Vale «Tú mandas hoy»",
    resumen: "Comodín VIP: tú decides el plan completo de la tarde.",
    parrafos: [
      "Llegó el comodín dorado del calendario. El día que decidas usarlo, tú tienes el control total del itinerario: adónde vamos, qué comemos, qué música suena y a qué ritmo nos movemos."
    ],
    vale: {
      codigo: "VALE-VIP-15",
      titulo: "Comodín oficial: «Tú mandas hoy»",
      detalle: "Decides el plan completo de la tarde sin objeciones. Mi único trabajo es disfrutar contigo y consentirte.",
      validez: "Pase VIP sin fecha de caducidad"
    }
  },
  {
    dia: 16,
    tipo: "Digital / Video",
    categoria: "recuerdo",
    formato: "video",
    titulo: "Un video corto grabado para ti",
    resumen: "Un mensaje espontáneo de 30 segundos solo para verte sonreír.",
    parrafos: [
      "Quise dejar de escribir por un día y decírtelo mirándote a la cámara. Dale play a este pequeño mensaje que grabé pensando en ti."
    ],
    video: {
      // Coloca tu video en assets/video/dia16.mp4 o coloca un enlace externo abajo
      src: "assets/video/dia16.mp4",
      enlaceExterno: "",
      mensajeAlternativo:
        "Tu video especial está listo para añadirse en assets/video/dia16.mp4 (o puedes ver el mensaje en vivo cuando nos veamos hoy ♥)."
    }
  },
  {
    dia: 17,
    tipo: "Cita (Salida)",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Cita de helados o postres",
    resumen: "Salir a conversar tranquilos sin distracciones.",
    parrafos: [
      "A veces el mejor lujo es sentarse frente a frente con un helado o un postre delicioso, dejar el celular guardado y conversar de todo y de nada."
    ],
    vale: {
      codigo: "VALE-17",
      titulo: "Cita dulce de helados o postres",
      detalle: "Salimos por tu helado o postre favorito con regla oficial: cero apuros y mucha conversación.",
      validez: "Válido cualquier día con ganas de algo dulce"
    }
  },
  {
    dia: 18,
    tipo: "Regalo pequeño",
    categoria: "recuerdo",
    formato: "regalo",
    titulo: "Detalle de tu hobby",
    resumen: "Un pequeño regalo acorde a lo que disfrutas hacer.",
    parrafos: [
      "Me encanta ver cómo te brillan los ojos cuando haces las cosas que te apasionan. Por eso el detalle de hoy está inspirado en tus gustos y en lo que disfrutas crear o coleccionar."
    ],
    pistaFisica:
      "Sorpresa física del día 18: un pequeño detalle pensado para acompañar tus momentos favoritos."
  },
  {
    dia: 19,
    tipo: "Digital / Futuro",
    categoria: "recuerdo",
    formato: "deseos",
    titulo: "Mapa de deseos para el próximo año",
    resumen: "Tres planes o lugares que quiero vivir contigo el año que viene.",
    parrafos: [
      "Pensar en el próximo año me emociona sobre todo porque te imagino ahí conmigo. Aquí dejo tres deseos que quiero tachar de la lista junto a ti (y abajo puedes agregar uno tuyo para que quede guardado):"
    ],
    deseos: [
      {
        etiqueta: "Deseo 01 · Escapada",
        titulo: "Un viaje o paseo nuevo fuera de la rutina",
        descripcion: "Despertar en un lugar distinto, explorar sin prisa y volver con la galería llena de fotos."
      },
      {
        etiqueta: "Deseo 02 · Experiencia",
        titulo: "Aprender o probar algo totalmente nuevo juntos",
        descripcion: "Una clase, un concierto, una receta ambiciosa o una aventura que nunca hayamos hecho."
      },
      {
        etiqueta: "Deseo 03 · Lo esencial",
        titulo: "Seguir celebrando nuestros pequeños rituales",
        descripcion: "Más cafés tranquilos, más noches de risas y nunca perder las ganas de cuidarnos."
      }
    ]
  },
  {
    dia: 20,
    tipo: "Cita (Casa)",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Cocinar algo juntos",
    resumen: "Preparar una cena sencilla, galletas o chocolate caliente.",
    parrafos: [
      "Música de fondo, ingredientes en la mesa y trabajo en equipo en la cocina. Podemos preparar una cena rica, hornear galletas navideñas o hacer el mejor chocolate caliente del mes."
    ],
    vale: {
      codigo: "VALE-20",
      titulo: "Cita de chefs en casa",
      detalle: "Elegimos receta juntos, compramos los ingredientes y cocinamos entre risas (y yo ayudo a lavar).",
      validez: "Válido cualquier tarde o noche libre"
    }
  },
  {
    dia: 21,
    tipo: "Vale / Tiempo",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Vale por una tarde libre de pendientes",
    resumen: "Te ayudo con alguna tarea o te consiento para que descanses.",
    parrafos: [
      "Diciembre suele llenarse de pendientes y cansancio. Este vale es para quitarte peso de encima: te ayudo con esa tarea fastidiosa que tienes pendiente o me encargo de todo para que solo descanses."
    ],
    vale: {
      codigo: "VALE-21",
      titulo: "Tarde libre de pendientes",
      detalle: "Tu asistente personal por una tarde: apoyo en pendientes, recados o descanso total consentido.",
      validez: "Úsalo el día que necesites un respiro"
    }
  },
  {
    dia: 22,
    tipo: "Digital / Audio",
    categoria: "recuerdo",
    formato: "audio",
    titulo: "Nota de voz / Lectura especial",
    resumen: "Un audio mío contándote una anécdota especial de este año.",
    parrafos: [
      "Ponte audífonos o busca un rinconcito tranquilo. Grabé esta nota de voz recordando una de mis anécdotas favoritas de este año contigo."
    ],
    audio: {
      // Coloca tu audio en assets/audio/dia22.mp3
      src: "assets/audio/dia22.mp3",
      titulo: "Anécdota del año · Nota de voz para ti",
      transcripcion:
        "«Quería dejarte mi voz guardada aquí para recordarte aquel día en el que nos reímos tanto que perdimos la noción del tiempo. Gracias por hacer de este año uno que siempre voy a recordar con una sonrisa.»"
    }
  },
  {
    dia: 23,
    tipo: "Cita (Previa)",
    categoria: "vale",
    formato: "vale",
    esVale: true,
    titulo: "Salida tranquila previa a Navidad",
    resumen: "Un café o paseo breve antes del ajetreo de las fiestas familiares.",
    parrafos: [
      "Antes de que empiecen las corridas y celebraciones de Nochebuena, reservemos un ratito solo para nosotros dos: un café, un brindis adelantado y un abrazo largo."
    ],
    vale: {
      codigo: "VALE-23",
      titulo: "Brindis tranquilo de víspera",
      detalle: "Un café o paseo sereno solo para los dos antes de la noche de Navidad.",
      validez: "Especial de víspera navideña"
    }
  },
  {
    dia: 24,
    tipo: "Gran Final",
    categoria: "recuerdo",
    formato: "final",
    titulo: "Carta de Navidad + pista secreta",
    resumen: "Mensaje final de adviento y la pista para encontrar tu regalo principal.",
    parrafos: [
      "¡Llegamos al día 24! Si abriste cada puerta durante este mes, ya sabes que detrás de cada detalle, cada vale y cada palabra había una sola intención: hacerte sentir lo mucho que te quiero y lo valiosa que eres en mi vida.",
      "Gracias por caminar conmigo este año, por tu amor bonito y por ser mi hogar favorito. Deseo que esta Navidad te regale paz, alegría y muchísimos abrazos.",
      "Y como todo gran final merece una última sorpresa… presiona el botón de abajo para revelar la pista de tu regalo principal de Navidad."
    ],
    cita: "«Mi mejor regalo de este año no cabe en una caja: eres tú.»",
    pistaRegaloPrincipal:
      "✨ Pista de tu regalo: Busca donde guardamos los abrazos largos… o pregunta a la persona que más te quiere mientras le das un beso de Feliz Navidad. (Edita esta pista en data/dias.js)",
    firma: "¡Feliz Navidad, mi amor! ♥"
  }
];
