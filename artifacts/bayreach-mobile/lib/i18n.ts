export type Locale = "en" | "es";

const en = {
  home: "Home", explore: "Explore", map: "Map", quiz: "Quiz", majors: "Majors", saved: "Saved", orgs: "For Orgs",
  switchLanguage: "Cambiar a español", switchTheme: "Switch theme", save: "Save", savedProgram: "Remove saved program",
  homePill: "For Bay Area High School Students", homeLine1: "Find your next", homeLine2: "big opportunity.",
  homeTitleOne: "Find your next", homeTitleTeal: "big", homeTitleTwo: "opportunity.", homeSubtitle: "Discover free and low-cost internships, summer programs, and volunteer opportunities across the Bay Area.", homeSearch: "Search programs", chipStem: "STEM", chipArts: "Arts", chipFree: "Free programs", homeSection: "Find your path", homeQuizSub: "Get personalized program ideas.", homeMajorsSub: "Explore college majors that fit you.", missionText: "The best Bay Area opportunities should be easy for every student to find.", explorePrograms: "Explore programs",
  homeSub: "Discover free and low-cost internships, summer programs, and volunteer opportunities across the Bay Area.",
  searchPrograms: "Search programs", popular: "Popular:", internship: "internship", volunteer: "volunteer", stemCamp: "STEM camp",
  notSure: "Not sure where to start?", takeQuiz: "Take the 4-question quiz", tryMatcher: "Try Major Matcher",
  mission: "Our mission", missionTitle: "We built this for students like you.",
  missionBody: "The best opportunities around the Bay are free — but they are scattered across dozens of sites, buried in flyers, or passed along by word of mouth.",
  missionBody2: "BayReach helps young, curious people find them without needing an inside connection. No counselor, no cost, no catch.",
  missionOne: "Free and low-cost programs only", missionTwo: "English and Spanish throughout the app", missionThree: "Browse freely — no account required", startExploring: "Start exploring programs →",
  personalized: "Personalized for you", findMatch: "Find your perfect match", answerQuick: "Answer three quick questions and we’ll find programs that fit you.",
  gradeQuestion: "What grade are you in?", interestQuestion: "What are you into?", goalQuestion: "What would make this worth it?", continue: "Continue", seeMatches: "See matches", back: "Back", retake: "Retake the quiz",
  majorMatcher: "Major Matcher", majorIntro: "Find majors that fit you", majorSub: "Answer 7 quick questions about what you enjoy, and we’ll suggest college majors worth exploring.",
  majorTitle: "Find your best-fit majors", majorSubtitle: "Answer seven quick questions about what you enjoy, and discover college majors worth exploring.", startMatcher: "Start exploring", question: "Question {n} of 7", next: "Next", yourMatches: "Your Major Matches", matchesSubtitle: "Based on your answers, here are majors worth a closer look.", restart: "Retake Major Matcher",
  majorFeature1: "7 quick questions", majorFeature1d: "Subjects, interests, and what matters to you in a career", majorFeature2: "Majors + careers", majorFeature2d: "See matching majors and related careers", majorFeature3: "Connected to BayReach", majorFeature3d: "Jump to programs that fit each major", majorNote: "This is an exploration tool, not a test. Your matches are starting points, not a decision about what you must study.", majorStart: "Start exploring →",
  questionOf: "Question {n} of 7", pickOne: "Pick at least one to continue.", pickUpTo3: "Pick up to 3.", pickUpTo2: "Pick up to 2.", pickAll: "Pick all that apply.",
  majorResults: "Your Major Matches", majorResultsSub: "Based on your answers, here are majors worth a closer look.", whyMatches: "Why it matches", careers: "Potential careers", related: "Related majors", exploreOpportunities: "Explore opportunities", retakeMatcher: "Retake Major Matcher", scoreNote: "Match percentages are recommendation scores based on your answers — not a scientific measurement.",
  all: "All", free: "Free", grades: "Grades", closingSoon: "Closing soon", deadlines: "{n} deadlines coming up", noPrograms: "No programs match that", clearFilters: "Clear filters", program: "program", programs: "programs",
  savedPrograms: "Saved programs", nothingSaved: "Nothing saved yet", savedSub: "Tap the bookmark on any program and it will appear here with its deadline.", browse: "Browse programs",
  searchCity: "Search a Bay Area city", mapTip: "Pan, zoom, or tap a marker", allCities: "All cities", programsHere: "Programs here", openApplication: "Open application", whatYouGet: "What you get", deadline: "Deadline", programType: "Program type", eligibility: "Eligibility", location: "Location", cost: "Cost",
};

const es: typeof en = {
  home: "Inicio", explore: "Explorar", map: "Mapa", quiz: "Quiz", majors: "Carreras", saved: "Guardados", orgs: "Para Orgs",
  switchLanguage: "Switch to English", switchTheme: "Cambiar tema", save: "Guardar", savedProgram: "Quitar programa guardado",
  homePill: "Para estudiantes de preparatoria del Área de la Bahía", homeLine1: "Encuentra tu próxima", homeLine2: "gran oportunidad.",
  homeTitleOne: "Encuentra tu próxima", homeTitleTeal: "gran", homeTitleTwo: "oportunidad.", homeSubtitle: "Descubre prácticas, programas de verano y oportunidades de voluntariado gratuitos y de bajo costo en el Área de la Bahía.", homeSearch: "Buscar programas", chipStem: "STEM", chipArts: "Arte", chipFree: "Programas gratis", homeSection: "Encuentra tu camino", homeQuizSub: "Obtén ideas de programas para ti.", homeMajorsSub: "Explora carreras universitarias compatibles.", missionText: "Las mejores oportunidades del Área de la Bahía deben ser fáciles de encontrar para cada estudiante.", explorePrograms: "Explorar programas",
  homeSub: "Descubre prácticas, programas de verano y oportunidades de voluntariado gratuitos y de bajo costo en el Área de la Bahía.",
  searchPrograms: "Buscar programas", popular: "Populares:", internship: "prácticas", volunteer: "voluntariado", stemCamp: "campamento STEM",
  notSure: "¿No sabes por dónde empezar?", takeQuiz: "Haz el quiz de 4 preguntas", tryMatcher: "Prueba Major Matcher",
  mission: "Nuestra misión", missionTitle: "Creamos esto para estudiantes como tú.",
  missionBody: "Las mejores oportunidades del Área de la Bahía son gratuitas, pero están repartidas en decenas de sitios, perdidas en volantes o se pasan de boca en boca.",
  missionBody2: "BayReach ayuda a jóvenes curiosos a encontrarlas sin necesitar un contacto por dentro. Sin consejero, sin costo, sin trampa.",
  missionOne: "Solo programas gratuitos o de bajo costo", missionTwo: "Inglés y español en toda la app", missionThree: "Explora libremente — no necesitas una cuenta", startExploring: "Empieza a explorar programas →",
  personalized: "Personalizado para ti", findMatch: "Encuentra tu coincidencia ideal", answerQuick: "Responde tres preguntas rápidas y encontraremos programas que encajen contigo.",
  gradeQuestion: "¿En qué grado estás?", interestQuestion: "¿Qué te interesa?", goalQuestion: "¿Qué haría que valga la pena?", continue: "Continuar", seeMatches: "Ver coincidencias", back: "Atrás", retake: "Repetir el quiz",
  majorMatcher: "Major Matcher", majorIntro: "Encuentra carreras que van contigo", majorSub: "Responde 7 preguntas rápidas sobre lo que te gusta y te sugeriremos carreras universitarias para explorar.",
  majorTitle: "Encuentra carreras ideales para ti", majorSubtitle: "Responde siete preguntas rápidas sobre lo que disfrutas y descubre carreras universitarias para explorar.", startMatcher: "Empezar a explorar", question: "Pregunta {n} de 7", next: "Siguiente", yourMatches: "Tus carreras compatibles", matchesSubtitle: "Según tus respuestas, estas carreras valen una mirada más de cerca.", restart: "Repetir Major Matcher",
  majorFeature1: "7 preguntas rápidas", majorFeature1d: "Materias, intereses y lo que más te importa en una carrera", majorFeature2: "Carreras + trayectorias", majorFeature2d: "Ve carreras compatibles y profesiones relacionadas", majorFeature3: "Conectado a BayReach", majorFeature3d: "Pasa a programas que encajan con cada carrera", majorNote: "Esta es una herramienta de exploración, no un examen. Tus coincidencias son puntos de partida, no una decisión sobre lo que debes estudiar.", majorStart: "Empezar a explorar →",
  questionOf: "Pregunta {n} de 7", pickOne: "Elige al menos una para continuar.", pickUpTo3: "Elige hasta 3.", pickUpTo2: "Elige hasta 2.", pickAll: "Elige todas las que apliquen.",
  majorResults: "Tus carreras compatibles", majorResultsSub: "Según tus respuestas, estas carreras valen una mirada más de cerca.", whyMatches: "Por qué coincide", careers: "Posibles trayectorias", related: "Carreras relacionadas", exploreOpportunities: "Explorar oportunidades", retakeMatcher: "Repetir Major Matcher", scoreNote: "Los porcentajes son puntajes de recomendación basados en tus respuestas — no una medición científica.",
  all: "Todas", free: "Gratis", grades: "Grados", closingSoon: "Cierra pronto", deadlines: "{n} fechas límite próximas", noPrograms: "No hay programas que coincidan", clearFilters: "Borrar filtros", program: "programa", programs: "programas",
  savedPrograms: "Programas guardados", nothingSaved: "Aún no has guardado nada", savedSub: "Toca el marcador de un programa y aparecerá aquí con su fecha límite.", browse: "Ver programas",
  searchCity: "Busca una ciudad del Área de la Bahía", mapTip: "Mueve, acerca o toca un marcador", allCities: "Todas las ciudades", programsHere: "Programas aquí", openApplication: "Abrir solicitud", whatYouGet: "Lo que obtienes", deadline: "Fecha límite", programType: "Tipo de programa", eligibility: "Elegibilidad", location: "Ubicación", cost: "Costo",
};

export type TranslationKey = keyof typeof en;
export function translate(locale: Locale, key: TranslationKey, values?: { n?: string | number }) {
  const text = (locale === "es" ? es : en)[key];
  return values?.n === undefined ? text : text.replace("{n}", String(values.n));
}
export function localizeCategory(value: string, locale: Locale) {
  const categories: Record<string, [string, string]> = { stem: ["STEM", "STEM"], arts: ["Arts", "Arte"], leadership: ["Leadership", "Liderazgo"], community: ["Community", "Comunidad"] };
  return (categories[value] || [value, value])[locale === "es" ? 1 : 0];
}
export function localizeType(value: string, locale: Locale) {
  const text = value.replaceAll("_", " ");
  const types: Record<string, string> = { internship: "prácticas", volunteer: "voluntariado", summer_program: "programa de verano", leadership_program: "programa de liderazgo" };
  return locale === "es" ? (types[value] || text) : text;
}
