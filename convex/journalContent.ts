export const influences = [
  "Trabajo",
  "Familia",
  "Pareja",
  "Amistades",
  "Salud",
  "Plata",
  "Estudio",
  "Descanso",
  "Yo mismo",
  "Otra cosa",
];

export const moods = [
  ["Muy mal", "¿Qué te ayudaría a sentir un poco de alivio ahora?"],
  ["Mal", "¿Qué te pesó hoy y qué necesitabas en ese momento?"],
  ["Regular", "¿Qué parte del día te dejó pensando?"],
  ["Bien", "¿Qué te hizo bien y cómo podrías darle más lugar?"],
  ["Muy bien", "¿Qué detalle de este momento te gustaría guardar?"],
];

export const questions = [
  "¿Qué necesitabas escuchar hoy y nadie te dijo?",
  "¿Qué momento de hoy te gustaría recordar dentro de un año?",
  "¿En qué momentos sentís que sos más vos?",
  "¿Qué conversación te gustaría retomar?",
  "¿Qué cosa chiquita te hizo bien hoy?",
  "¿Qué estás aprendiendo a soltar?",
  "¿Qué emoción te costó aceptar últimamente?",
  "¿Qué parte de tu vida necesita un poco más de tu atención?",
  "¿Cuándo fue la última vez que perdiste la noción del tiempo?",
  "¿Qué te gustaría que alguien entendiera de vos?",
  "¿Qué hiciste hoy por primera vez en mucho tiempo?",
  "¿Qué te gustaría dejar para mañana sin culpa?",
  "¿Qué cambió en tu forma de tratarte?",
  "¿Qué sonido te hizo frenar un segundo hoy?",
  "¿Con quién pudiste bajar la guardia esta semana?",
  "¿Qué idea te da curiosidad últimamente?",
  "¿Qué aprendiste de algo que salió distinto a lo que esperabas?",
  "¿Qué notaste hoy en tu cuerpo?",
  "¿Qué gesto de alguien te acompañó durante el día?",
  "¿Qué te gustaría pedir y todavía no te animaste?",
  "¿En qué momento de hoy te hubiera venido bien una pausa?",
  "¿Qué parte de tu rutina disfrutás más de lo que pensabas?",
  "¿Qué lugar te hace sentir en casa?",
  "¿Qué decisión chiquita tomaste por vos hoy?",
  "¿Qué extrañás de una versión anterior de vos?",
  "¿Qué te gustaría hacer si tuvieras una tarde libre?",
  "¿Qué cosa te sorprendió de tu reacción hoy?",
  "¿Qué pregunta te quedó dando vueltas esta semana?",
  "¿Qué te hizo reír últimamente?",
  "¿Qué te resulta más fácil que hace un año?",
  "Si tu día fuera una foto, ¿qué se vería?",
  "¿Qué te gustaría decirte antes de cerrar el día?",
];

export const templates = [
  {
    title: "Descarga mental",
    prompt:
      "¿Qué tenés dando vueltas en la cabeza? Escribí lo que aparezca, en cualquier orden.",
  },
  {
    title: "Mi día en tres preguntas",
    prompt: "¿Qué pasó hoy?\n¿Cómo me sentí?\n¿Qué aprendí?",
  },
  {
    title: "Carta que nunca voy a enviar",
    prompt: "¿A quién le escribís? ¿Qué te quedó por decirle?",
  },
  {
    title: "Agradecimientos",
    prompt:
      "Anotá tres cosas que valorás de hoy. ¿Qué significó cada una para vos?",
  },
  {
    title: "Antes de dormir",
    prompt: "¿Qué quiero dejar atrás hoy?\n¿Qué quiero llevarme a mañana?",
  },
  {
    title: "Una decisión difícil",
    prompt: "¿Qué opciones tengo?\n¿Qué me da miedo?\n¿Qué deseo para mí?",
  },
  {
    future: true,
    title: "Carta a mi yo del futuro",
    prompt:
      "¿Qué querés contarle de tu vida de hoy? ¿Qué te gustaría preguntarle cuando vuelvas a leer esto?",
  },
];

export const journeys = [
  {
    id: "conocerme",
    title: "Conocerme un poco más",
    steps: [
      "¿Cómo te describirías sin hablar de lo que hacés?",
      "¿Qué cosas te hacen sentir en paz?",
      "¿Qué partes de vos solés ocultar?",
      "¿Qué cosas hacés para complacer a los demás?",
      "¿Qué valores querés que guíen tus decisiones?",
      "¿Qué estás necesitando en este momento?",
      "¿Qué descubriste sobre vos a lo largo de estos días?",
    ],
  },
  {
    id: "limites",
    title: "Aprender a poner límites",
    steps: [
      "¿Cuándo dijiste que sí con ganas de decir que no?",
      "¿Cómo te avisa el cuerpo cuando algo es demasiado?",
      "¿Qué te preocupa que pase si ponés un límite?",
      "¿Cómo dirías con tus palabras qué necesitás cuidar?",
      "¿Qué límite chiquito te gustaría probar esta semana?",
    ],
  },
  {
    id: "reconectar",
    title: "Reconectar conmigo",
    steps: [
      "¿Cuándo fue la última vez que te dedicaste un rato?",
      "¿Qué disfrutabas hacer de chico o de chica?",
      "¿Qué te pide el cuerpo hoy?",
      "¿En qué lugar te resulta fácil escucharte?",
      "¿Qué actividad te da energía?",
      "¿Qué querés hacer aunque nadie se entere?",
      "¿Qué espacio vas a reservar para vos?",
    ],
  },
  {
    id: "gratitud",
    title: "Cultivar la gratitud",
    steps: [
      "¿Qué detalle simple disfrutaste hoy?",
      "¿Qué gesto de alguien te alivió el día?",
      "¿Qué agradecés de tu casa?",
      "¿Qué comida te trae un buen recuerdo?",
      "¿Qué pudiste hacer hoy gracias a tu cuerpo?",
      "¿Qué canción te hizo compañía?",
      "¿Qué agradecés de una decisión que tomaste?",
      "¿Qué te regaló un rato al aire libre?",
      "¿Qué aprendizaje le debés a alguien?",
      "¿Qué te hizo sonreír sin esperarlo?",
      "¿Qué valorás de una amistad?",
      "¿Qué agradecés de tu forma de ser?",
      "¿A quién te gustaría darle las gracias y por qué?",
      "¿Qué empezaste a notar en estas dos semanas?",
    ],
  },
  {
    id: "emociones",
    title: "Entender mis emociones",
    steps: [
      "¿Qué emoción tuvo más lugar hoy?",
      "¿Qué estaba pasando cuando apareció?",
      "¿Dónde la sentiste en el cuerpo?",
      "¿Qué impulso te dio y qué hiciste después?",
      "¿Qué necesitabas en ese momento?",
      "¿Con quién te gustaría compartir lo que sentiste?",
      "¿Qué querés recordar la próxima vez que aparezca?",
    ],
  },
  {
    id: "exigencia",
    title: "Explorar mi relación con la exigencia",
    steps: [
      "¿Cuándo sentiste que lo que hiciste no alcanzaba?",
      "¿De dónde viene esa expectativa?",
      "¿Qué le dirías a una amistad en tu lugar?",
      "¿Cómo sería hacer lo suficiente por hoy?",
      "¿Qué permiso te gustaría darte de ahora en más?",
    ],
  },
  {
    id: "cierre",
    title: "Cerrar una etapa",
    steps: [
      "¿Qué marca el fin de esta etapa para vos?",
      "¿Qué vas a extrañar?",
      "¿Qué te quedó pendiente y cómo te sentís con eso?",
      "¿Qué querés llevarte de esta experiencia?",
      "¿Cómo te gustaría despedirte?",
    ],
  },
  {
    id: "futuro",
    title: "Pensar el futuro que quiero",
    steps: [
      "¿Cómo imaginás un día común dentro de tres años?",
      "¿Con quién te gustaría compartirlo?",
      "¿Qué lugar tendría el descanso?",
      "¿Qué te gustaría aprender para llegar ahí?",
      "¿Qué incertidumbre te cuesta aceptar?",
      "¿Con qué apoyos contás hoy?",
      "¿Qué primer paso podés dar esta semana?",
    ],
  },
];
export function validDay(day: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day
  );
}
