/* =========================================================
   CONFIGURACIÓN EDITABLE · PARA CLARIBEL (DE ISRAEL)
   Puedes cambiar textos, frases, fotos, carta y música aquí.
   ========================================================= */

window.APP_CONFIG = {
  // Remitente y destinataria
  senderName: "Israel",
  recipientName: "Claribel",
  senderBadge: "De Israel para Claribel",
  senderAvatar: "assets/perfil-israel.jpg",

  // Pantalla de inicio
  introLine1: "Feliz Año",
  introLine2: "Nuevo 2027",
  clockTimeText: "11:59 p. m.",
  clockSubtitle: "¡Falta un minuto para Año Nuevo!",
  startButtonTop: "TE DESEO LO MEJOR",
  startButtonBottom: "PULSA AQUÍ",

  // Escultura central (alterna entre Corazón 3D, Año Nuevo 2027 y Gracias, Clari)
  sculptureLine1: "Feliz Año Nuevo",
  sculptureYear: "2027",
  sculptureThirdText: "Gracias, Clari",
  sculptureCycleMs: 6500,

  // Botón para abrir la carta
  letterButtonLabel: "Pulsa para leer la carta",

  // Música opcional: coloca tu canción en assets/musica.mp3
  // Si no existe ese archivo, sonará automáticamente una melodía ambiental de piano.
  audioFile: "assets/musica.mp3",

  // Frases orbitales que flotan en la galaxia 3D
  orbitPhrases: [
    { text: "HABERTE CONOCIDO FUE LO MEJOR", color: "#ffe7a8" },
    { text: "LO MEJOR DE MI 2026", color: "#ffb8d4" },
    { text: "TE DESEO LO MEJOR", color: "#fff1cf" },
    { text: "AUTÉNTICA Y ÚNICA", color: "#ffd896" },
    { text: "GRACIAS POR COINCIDIR", color: "#ffc2dd" },
    { text: "ME EMOCIONA VERTE", color: "#fff5e0" },
    { text: "TU ALEGRÍA GENUINA", color: "#f6c98e" },
    { text: "ÉXITOS EN TU INTERNADO 2027", color: "#ffe0a8" },
    { text: "ORGULLOSO DE TI", color: "#f8b4d8" },
    { text: "CALIDEZ Y PAZ", color: "#ffebd0" },
    { text: "TU AURA TAN LINDA", color: "#e8b6ff" },
    { text: "SALUD, CALMA Y ÉXITOS", color: "#ffd8a6" },
    { text: "CON MUCHO CARIÑO", color: "#ffbdd4" },
    { text: "FELIZ AÑO NUEVO 2027", color: "#ffe59e" },
    { text: "TE QUIERO UN MONTÓN", color: "#ff9fc5" },
    { text: "DE ISRAEL PARA CLARIBEL", color: "#fff0d6" }
  ],

  // Fotos + frases que giran como Polaroids luminosas dentro de la galaxia
  memories: [
    {
      id: "foto1",
      photo: "assets/foto1.jpg",
      shortPhrase: "Lo mejor de mi 2026",
      title: "Lo mejor de mi 2026",
      message: "Entre todas las altas y bajas que cada uno pudo haber vivido, coincidir contigo y compartir momentos tan sencillos como un café y una charla lo hizo inolvidable."
    },
    {
      id: "foto2",
      photo: "assets/foto2.jpg",
      shortPhrase: "Haberte conocido",
      title: "Haberte conocido fue lo mejor",
      message: "Empezamos a hablar de una manera un poco inesperada —y quizá rara para otros—, pero cada risa, cada encuentro y esta foto juntos es algo que guardo con muchísimo cariño y no cambiaría por nada."
    },
    {
      id: "foto3",
      photo: "assets/foto3.jpg",
      shortPhrase: "Auténtica y única",
      title: "Auténtica y única",
      message: "Eres extrovertida a tu modo, observadora y atenta a los pequeños detalles. Por encima de todo, lo que más admiro es lo auténtica y única que eres. No te imaginas la emoción que me da verte."
    },
    {
      id: "foto4",
      photo: "assets/foto4.jpg",
      shortPhrase: "Tu alegría y ternura",
      title: "Tu alegría genuina y ternura",
      message: "Tienes un carisma y una ternura espontánea que transmiten muchísima calidez y paz. Incluso en tus momentos tímidos, iluminas el lugar."
    },
    {
      id: "foto5",
      photo: "assets/foto5.jpg",
      shortPhrase: "Un recuerdo especial",
      title: "Aquel recuerdo especial",
      message: "Cómo nos conocimos y todo lo que fue pasando entre nosotros, incluyendo aquel beso, es algo que guardo en lo más bonito de este 2026. Feliz Año Nuevo, Clari."
    }
  ],

  // Carta completa (respetada palabra por palabra)
  letter: {
    headerFrom: "De Israel para Claribel",
    headerDate: "31 de diciembre de 2026 · Bienvenido 2027",
    greeting: "Hola, Clari:",
    paragraphs: [
      "Te escribo este pequeño detalle porque ya termina el año y, entre todas las altas y bajas que cada uno pudo haber vivido, siento que lo mejor que me pasó este 2026 fue conocerte.",
      "Eres una persona realmente especial: extrovertida a tu modo y de esas con las que de verdad vale la pena pasar el tiempo; observadora, atenta a los pequeños detalles, con una alegría genuina, carisma y una ternura espontánea que transmite mucha calidez y paz. Pero, por encima de todo, lo que más admiro es lo auténtica y única que eres. De corazón, no te imaginas la emoción que me da verte.",
      "Aunque empezamos a hablar de una manera un poco inesperada —y que quizá para otros se vería rara—, cómo nos conocimos y todo lo que fue pasando entre nosotros, incluyendo aquel beso, es algo que guardo con muchísimo cariño y no cambiaría por nada. También aprovecho para disculparme por aquella confusión de Navidad; lamento mucho si te incomodé en algún momento.",
      "Este 2027 comienza una etapa enorme para ti con tu internado. Es totalmente normal sentir nervios o algo de ansiedad ante un cambio así, pero ojalá también te des permiso de sentirte muy orgullosa y feliz: por fin empieza aquello por lo que tanto trabajaste estos cinco años. Tal vez en el camino no todo salió como lo planeaste, pero mírate, llegaste hasta acá. Sé que vas a poder con todo porque eres más que capaz; se nota en tu mirada y en esa aura tan linda que desprendes.",
      "Quizá no soy muy bueno expresándome por escrito —y aunque no lo creas, llevo todo el día escribiendo estas palabras poco a poco—, pero quería hacerlo con el cuidado que te mereces. Personalmente, quiero estar presente en tu vida este 2027, y ten por seguro que tú también estarás en la mía. Te aprecio muchísimo.",
      "Te deseo un muy feliz Año Nuevo, lleno de salud, calma y muchos éxitos en esta nueva etapa. Te quiero un montón."
    ],
    signPrefix: "Con mucho cariño,",
    signature: "Israel",
    signSub: "Para Claribel · Feliz Año Nuevo 2027"
  }
};
