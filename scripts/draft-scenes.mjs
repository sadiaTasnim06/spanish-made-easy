import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const root = new URL("../", import.meta.url).pathname
const vocabDir = join(root, "content/vocabulary")

function appendWords(file, words) {
  const path = join(vocabDir, file)
  const existing = JSON.parse(readFileSync(path, "utf8"))
  const ids = new Set(existing.words.map((word) => word.id))
  const fresh = words.filter((word) => !ids.has(word.id))
  if (fresh.length === 0) return
  existing.words.push(...fresh)
  writeFileSync(path, `${JSON.stringify(existing, null, 2)}\n`)
}

const noun = (id, spanish, english, article, exampleSpanish, exampleEnglish, extra = {}) => ({
  id,
  spanish,
  english,
  partOfSpeech: "noun",
  level: "A2",
  article,
  exampleSpanish,
  exampleEnglish,
  ...extra,
})

appendWords("everyday-essentials.json", [
  noun("everyday-essentials-apellido", "apellido", "surname", "el", "Mi apellido es García.", "My surname is García."),
  {
    id: "everyday-essentials-encantado",
    spanish: "encantado",
    english: "pleased to meet you",
    partOfSpeech: "adjective",
    level: "A2",
    exampleSpanish: "Encantado de conocerte.",
    exampleEnglish: "Pleased to meet you.",
  },
])
appendWords("food-and-drink.json", [
  noun("food-and-drink-cortado", "cortado", "coffee with a little milk", "el", "Un cortado, por favor.", "A coffee with a little milk, please.", {
    spainNote: "In Spain a cortado is an espresso with a splash of milk.",
  }),
  noun("food-and-drink-tapa", "tapa", "small plate of food", "la", "Quiero una tapa.", "I want a small plate of food."),
])
appendWords("shopping-and-money.json", [
  noun("shopping-and-money-rebajas", "rebajas", "sales", "las", "Hay rebajas hoy.", "There are sales today."),
  noun("shopping-and-money-ticket", "ticket", "receipt", "el", "¿Me da el ticket?", "Can you give me the receipt?"),
])
appendWords("town-and-places.json", [
  noun("town-and-places-semaforo", "semáforo", "traffic light", "el", "El semáforo está allí.", "The traffic light is over there."),
  noun("town-and-places-ascensor", "ascensor", "lift", "el", "El ascensor está a la derecha.", "The lift is on the right."),
])
appendWords("travel-and-transport.json", [
  noun("travel-and-transport-transbordo", "transbordo", "change of train", "el", "Hay un transbordo en Madrid.", "There is a change of train in Madrid."),
  noun("travel-and-transport-maleta", "maleta", "suitcase", "la", "Mi maleta está aquí.", "My suitcase is here."),
])
appendWords("body-and-health.json", [
  noun("body-and-health-alergia", "alergia", "allergy", "la", "Tengo una alergia.", "I have an allergy."),
  noun("body-and-health-jarabe", "jarabe", "syrup", "el", "Este jarabe es para la tos.", "This syrup is for a cough."),
])
appendWords("free-time.json", [
  noun("free-time-terraza", "terraza", "terrace", "la", "La terraza está fuera.", "The terrace is outside."),
])
appendWords("the-home.json", [
  noun("the-home-calefaccion", "calefacción", "heating", "la", "La calefacción no funciona.", "The heating does not work."),
  noun("the-home-portero", "portero", "doorman", "el", "El portero tiene la llave.", "The doorman has the key."),
])
appendWords("work-and-study.json", [
  noun("work-and-study-reunion", "reunión", "meeting", "la", "La reunión es hoy.", "The meeting is today."),
  noun("work-and-study-adjunto", "adjunto", "attachment", "el", "El adjunto está en el mensaje.", "The attachment is in the message."),
])
appendWords("time-and-calendar.json", [
  {
    id: "time-and-calendar-anoche",
    spanish: "anoche",
    english: "last night",
    partOfSpeech: "adverb",
    level: "A2",
    exampleSpanish: "Anoche fui al cine.",
    exampleEnglish: "Last night I went to the cinema.",
  },
])
appendWords("weather-and-nature.json", [
  {
    id: "weather-and-nature-nublado",
    spanish: "nublado",
    english: "cloudy",
    partOfSpeech: "adjective",
    level: "A2",
    exampleSpanish: "Hoy está nublado.",
    exampleEnglish: "It is cloudy today.",
  },
])
appendWords("people-and-family.json", [
  noun("people-and-family-companero", "compañero", "colleague", "el", "Mi compañero está en la oficina.", "My colleague is in the office."),
])
appendWords("useful-verbs.json", [
  {
    id: "useful-verbs-fui",
    spanish: "fui",
    english: "I went",
    partOfSpeech: "verb",
    level: "A2",
    exampleSpanish: "Ayer fui al museo.",
    exampleEnglish: "Yesterday I went to the museum.",
  },
  {
    id: "useful-verbs-voy-a",
    spanish: "voy a",
    english: "I am going to",
    partOfSpeech: "phrase",
    level: "A2",
    exampleSpanish: "Voy a tomar un café.",
    exampleEnglish: "I am going to have a coffee.",
  },
  {
    id: "useful-verbs-me-lo",
    spanish: "me lo",
    english: "it to me",
    partOfSpeech: "phrase",
    level: "A2",
    exampleSpanish: "¿Me lo trae?",
    exampleEnglish: "Can you bring it to me?",
  },
  {
    id: "useful-verbs-por",
    spanish: "por",
    english: "because of or through",
    partOfSpeech: "preposition",
    level: "A2",
    exampleSpanish: "Gracias por el café.",
    exampleEnglish: "Thank you for the coffee.",
  },
  {
    id: "useful-verbs-para",
    spanish: "para",
    english: "for or in order to",
    partOfSpeech: "preposition",
    level: "A2",
    exampleSpanish: "El zumo es para Ana.",
    exampleEnglish: "The juice is for Ana.",
  },
])

function tokensFrom(answers) {
  const tokens = []
  const seen = new Set()
  for (const answer of answers) {
    for (const word of answer.replace(/[¿?¡!.,;:«»"“”]/g, " ").split(/\s+/)) {
      const key = word.toLocaleLowerCase("es")
      if (!word || seen.has(key)) continue
      seen.add(key)
      tokens.push(word)
    }
  }
  return tokens
}

function say(speaker, line, lineEnglish, prompt, answers, extra = {}) {
  return {
    speaker,
    line,
    lineEnglish,
    prompt,
    acceptedAnswers: answers,
    tokens: tokensFrom(answers),
    newWordIds: extra.newWordIds ?? [],
    repair: false,
    unknownWordId: null,
    grammarNote: extra.grammarNote ?? null,
  }
}

const repairAnswers = [
  "No entiendo. ¿Puede repetir?",
  "¿Puede repetir?",
  "No entiendo.",
  "Más despacio, por favor.",
]

function repair(speaker, line, lineEnglish, unknownWordId, extraIds = []) {
  return {
    ...say(speaker, line, lineEnglish, "Say you did not understand and ask them to repeat.", repairAnswers, {
      newWordIds: [...extraIds, unknownWordId],
    }),
    repair: true,
    unknownWordId,
  }
}

const scenes = [
  {
    id: "meeting-someone",
    title: "Meeting someone",
    aim: "Greet someone and say your name.",
    spainNote: null,
    sortOrder: 1,
    phrases: ["everyday-essentials-hola", "everyday-essentials-buenos-dias", "everyday-essentials-me-llamo", "everyday-essentials-gracias", "everyday-essentials-hasta-luego"],
    scenes: [
      {
        id: "meeting-someone-a",
        title: "Saying hello",
        replies: [
          say("Luis", "Hola, buenos días.", "Hello, good morning.", "Say hello and good morning.", ["Hola, buenos días."], { newWordIds: ["everyday-essentials-hola", "everyday-essentials-buenos-dias"] }),
          say("Luis", "¿Cómo te llamas?", "What is your name?", "Say your name is Ana.", ["Me llamo Ana."], { newWordIds: ["everyday-essentials-me-llamo"] }),
          repair("Luis", "¿Cuál es tu apellido?", "What is your surname?", "everyday-essentials-apellido", ["everyday-essentials-no-entiendo", "everyday-essentials-mas-despacio"]),
          say("Luis", "¿Cómo te llamas?", "What is your name?", "Say your name is Ana.", ["Me llamo Ana."]),
          say("Luis", "Mucho gusto.", "Pleased to meet you.", "Say thank you.", ["Gracias."], { newWordIds: ["everyday-essentials-gracias"] }),
          repair("Luis", "Encantado de conocerte.", "Pleased to meet you.", "everyday-essentials-encantado"),
          say("Luis", "Hola, Ana.", "Hello, Ana.", "Say see you later.", ["Hasta luego."], { newWordIds: ["everyday-essentials-hasta-luego"] }),
          say("Luis", "Hasta luego.", "See you later.", "Say goodbye.", ["Adiós."]),
        ],
      },
      {
        id: "meeting-someone-b",
        title: "They ask more",
        replies: [
          say("Luis", "Buenas tardes.", "Good afternoon.", "Say good afternoon.", ["Buenas tardes."]),
          say("Luis", "¿Hablas español?", "Do you speak Spanish?", "Say you do not speak much Spanish.", ["No hablo mucho español."]),
          repair("Luis", "¿Me dice el apellido?", "Can you tell me the surname?", "everyday-essentials-apellido"),
          say("Luis", "¿Cómo te llamas?", "What is your name?", "Say your name is Ana.", ["Me llamo Ana."]),
          say("Luis", "¿Qué tal?", "How are you?", "Say very well, thank you.", ["Muy bien, gracias."]),
          repair("Luis", "Encantado, señora.", "Pleased to meet you, madam.", "everyday-essentials-encantado"),
          say("Luis", "Vale.", "Okay.", "Say okay.", ["Vale."]),
          say("Luis", "Hasta luego.", "See you later.", "Say see you later.", ["Hasta luego."]),
        ],
      },
    ],
  },
]

// The rest of the course is added below before writing files.
scenes.push(
  course("ordering-a-drink", "Ordering a drink", "Order a coffee or a juice and ask for the bill.", "Spain says zumo. Much of Latin America says jugo.", 2, ["food-and-drink-cafe", "food-and-drink-zumo", "everyday-essentials-por-favor", "food-and-drink-cuenta", "everyday-essentials-vale"], [
    say("Camarero", "Buenos días.", "Good morning.", "Ask for a coffee, please.", ["Un café, por favor."]),
    say("Camarero", "¿Algo más?", "Anything else?", "Say you are going to have a coffee.", ["Voy a tomar un café."], {
      newWordIds: ["useful-verbs-voy-a"],
      grammarNote: "Voy a plus a verb says what you are going to do. Voy a tomar un café means you are going to have a coffee.",
    }),
    repair("Camarero", "¿Lo quiere cortado?", "Do you want it with a little milk?", "food-and-drink-cortado"),
    say("Camarero", "¿Un café?", "A coffee?", "Ask for a coffee, please.", ["Un café, por favor."]),
    say("Camarero", "Aquí tiene.", "Here you are.", "Ask for a juice, please.", ["Un zumo, por favor.", "Un jugo, por favor."]),
    repair("Camarero", "¿Quiere una tapa?", "Do you want a small plate of food?", "food-and-drink-tapa"),
    say("Camarero", "¿Algo más?", "Anything else?", "Say no, thank you.", ["No, gracias."]),
    say("Camarero", "Vale.", "Okay.", "Ask for the bill, please.", ["La cuenta, por favor."]),
  ], [
    say("Camarero", "Buenas tardes.", "Good afternoon.", "Ask for a juice, please.", ["Un zumo, por favor.", "Un jugo, por favor."]),
    say("Camarero", "Aquí tiene el zumo.", "Here is the juice.", "Say this is for Ana.", ["Es para Ana."], {
      newWordIds: ["useful-verbs-para"],
      grammarNote: "Para says who something is for, or the purpose. Es para Ana means it is for Ana.",
    }),
    repair("Camarero", "¿Lo quiere cortado?", "Do you want it with a little milk?", "food-and-drink-cortado"),
    say("Camarero", "¿Un café o un zumo?", "A coffee or a juice?", "Ask for a coffee, please.", ["Un café, por favor."]),
    say("Camarero", "¿Está bien?", "Is it all right?", "Say thank you for the coffee.", ["Gracias por el café."], {
      newWordIds: ["useful-verbs-por"],
      grammarNote: "Por says why, or through a place. Gracias por el café thanks them for the coffee.",
    }),
    repair("Camarero", "¿Quiere una tapa?", "Do you want a small plate of food?", "food-and-drink-tapa"),
    say("Camarero", "¿Algo más?", "Anything else?", "Say no, thank you.", ["No, gracias."]),
    say("Camarero", "Cuando quiera.", "Whenever you like.", "Ask for the bill, please.", ["La cuenta, por favor."]),
  ]),
  course("at-the-market", "At the market", "Buy bread and fruit and ask the price.", null, 3, ["food-and-drink-pan", "food-and-drink-manzana", "useful-verbs-cuanto-cuesta", "everyday-essentials-por-favor", "everyday-essentials-gracias"], [
    say("Tendero", "Buenos días.", "Good morning.", "Ask for the bread, please.", ["El pan, por favor."]),
    say("Tendero", "Aquí tiene el pan.", "Here is the bread.", "Ask how much it is.", ["¿Cuánto cuesta?"]),
    repair("Tendero", "El ticket dice un euro.", "The receipt says one euro.", "shopping-and-money-ticket"),
    say("Tendero", "Cuesta un euro.", "It costs one euro.", "Say okay.", ["Vale."]),
    say("Tendero", "¿Algo más?", "Anything else?", "Ask for an apple, please.", ["Una manzana, por favor."]),
    repair("Tendero", "¿Le hago un ticket?", "Shall I make you a receipt?", "shopping-and-money-ticket"),
    say("Tendero", "¿Quiere el ticket?", "Do you want the receipt?", "Say yes, please.", ["Sí, por favor."]),
    say("Tendero", "Aquí tiene.", "Here you are.", "Say thank you.", ["Gracias."]),
  ], [
    say("Tendero", "¿Qué desea?", "What would you like?", "Ask for the bread, please.", ["El pan, por favor."]),
    say("Tendero", "No hay pan.", "There is no bread.", "Ask for an apple, please.", ["Una manzana, por favor."]),
    repair("Tendero", "¿Le preparo el ticket?", "Shall I prepare the receipt?", "shopping-and-money-ticket"),
    say("Tendero", "¿Cuántas manzanas?", "How many apples?", "Ask for an apple, please.", ["Una manzana, por favor."]),
    say("Tendero", "Cuesta un euro.", "It costs one euro.", "Ask how much it is.", ["¿Cuánto cuesta?"]),
    repair("Tendero", "Se lo dejo en rebajas.", "I'll give it to you in the sales.", "shopping-and-money-rebajas"),
    say("Tendero", "Cuesta un euro.", "It costs one euro.", "Say okay.", ["Vale."]),
    say("Tendero", "Gracias.", "Thank you.", "Say thank you.", ["Gracias."]),
  ]),
)

function course(id, title, aim, spainNote, sortOrder, phraseIds, sceneA, sceneB) {
  return {
    id,
    title,
    aim,
    spainNote,
    sortOrder,
    phrases: phraseIds,
    scenes: [
      { id: `${id}-a`, title: "The usual exchange", replies: sceneA },
      { id: `${id}-b`, title: "When they say something else", replies: sceneB },
    ],
  }
}

const rest = [
  course("in-a-shop", "In a shop", "Ask for a larger size and pay by card.", null, 4, ["shopping-and-money-talla", "shopping-and-money-grande", "shopping-and-money-probador", "shopping-and-money-tarjeta", "shopping-and-money-efectivo"], [
    say("Dependienta", "Buenos días.", "Good morning.", "Ask for a large size, please.", ["Una talla grande, por favor."]),
    say("Dependienta", "El probador está allí.", "The fitting room is over there.", "Say thank you.", ["Gracias."]),
    repair("Dependienta", "Está en rebajas.", "It is in the sales.", "shopping-and-money-rebajas"),
    say("Dependienta", "¿Le gusta?", "Do you like it?", "Say yes, please.", ["Sí, por favor."]),
    say("Dependienta", "¿Paga con tarjeta?", "Are you paying by card?", "Say by card, please.", ["Con tarjeta, por favor."]),
    repair("Dependienta", "¿Quiere el ticket?", "Do you want the receipt?", "shopping-and-money-ticket"),
    say("Dependienta", "¿Tarjeta o efectivo?", "Card or cash?", "Say by card, please.", ["Con tarjeta, por favor."]),
    say("Dependienta", "Vale.", "Okay.", "Say thank you.", ["Gracias."]),
  ], [
    say("Dependienta", "¿Qué talla quiere?", "What size do you want?", "Ask for a large size, please.", ["Una talla grande, por favor."]),
    say("Dependienta", "No hay talla grande.", "There is no large size.", "Ask where the fitting room is.", ["¿Dónde está el probador?"]),
    repair("Dependienta", "Hoy hay rebajas.", "There are sales today.", "shopping-and-money-rebajas"),
    say("Dependienta", "El probador está allí.", "The fitting room is over there.", "Say thank you.", ["Gracias."]),
    say("Dependienta", "¿Cómo paga?", "How are you paying?", "Say in cash.", ["En efectivo."]),
    repair("Dependienta", "¿Le doy el ticket?", "Shall I give you the receipt?", "shopping-and-money-ticket"),
    say("Dependienta", "¿Tarjeta o efectivo?", "Card or cash?", "Say by card, please.", ["Con tarjeta, por favor."]),
    say("Dependienta", "Aquí tiene.", "Here you are.", "Say thank you.", ["Gracias."]),
  ]),
  course("asking-the-way", "Asking the way", "Ask where the pharmacy is and follow the direction.", null, 5, ["everyday-essentials-perdon", "town-and-places-farmacia", "town-and-places-cerca", "town-and-places-derecha", "everyday-essentials-gracias", "everyday-essentials-de-nada"], [
    say("Señor", "Dígame.", "Yes?", "Say excuse me, where is the pharmacy?", ["Perdón, ¿dónde está la farmacia?"]),
    say("Señor", "La farmacia está cerca.", "The pharmacy is near.", "Ask if it is on the right.", ["¿Está a la derecha?"]),
    repair("Señor", "Está después del semáforo.", "It is after the traffic light.", "town-and-places-semaforo"),
    say("Señor", "A la derecha.", "To the right.", "Say thank you.", ["Gracias."]),
    say("Señor", "De nada.", "You're welcome.", "Ask if it is near.", ["¿Está cerca?"]),
    repair("Señor", "Suba en el ascensor.", "Go up in the lift.", "town-and-places-ascensor"),
    say("Señor", "Está cerca, a la derecha.", "It is near, on the right.", "Say thank you.", ["Gracias."]),
    say("Señor", "De nada.", "You're welcome.", "Say goodbye.", ["Adiós."]),
  ], [
    say("Señora", "¿Busca algo?", "Are you looking for something?", "Say excuse me, where is the pharmacy?", ["Perdón, ¿dónde está la farmacia?"]),
    say("Señora", "No está aquí.", "It is not here.", "Ask if it is near.", ["¿Está cerca?"]),
    repair("Señora", "Gire en el semáforo.", "Turn at the traffic light.", "town-and-places-semaforo"),
    say("Señora", "Está a la derecha.", "It is on the right.", "Say thank you.", ["Gracias."]),
    say("Señora", "Hay otra más cerca.", "There is another one nearer.", "Ask if it is near.", ["¿Está cerca?"]),
    repair("Señora", "Use el ascensor.", "Use the lift.", "town-and-places-ascensor"),
    say("Señora", "A la derecha.", "To the right.", "Say thank you.", ["Gracias."]),
    say("Señora", "De nada.", "You're welcome.", "Say goodbye.", ["Adiós."]),
  ]),
  course("catching-the-train", "Catching the train", "Buy a ticket and catch the train.", "In Spain, coger means to take or catch. In much of Latin America the verb is avoided.", 6, ["travel-and-transport-billete", "travel-and-transport-tren", "travel-and-transport-anden", "travel-and-transport-retraso", "travel-and-transport-coger"], [
    say("Taquillero", "Buenos días.", "Good morning.", "Ask for a ticket for the train, please.", ["Un billete para el tren, por favor."]),
    say("Taquillero", "Sale del andén tres.", "It leaves from platform three.", "Say you are going to catch the train.", ["Voy a coger el tren."]),
    repair("Taquillero", "Hay transbordo en Madrid.", "There is a change of train in Madrid.", "travel-and-transport-transbordo"),
    say("Taquillero", "El tren sale del andén tres.", "The train leaves from platform three.", "Ask if there is a delay.", ["¿Hay retraso?"]),
    say("Taquillero", "No hay retraso.", "There is no delay.", "Say okay.", ["Vale."]),
    repair("Taquillero", "¿Lleva maleta?", "Are you taking a suitcase?", "travel-and-transport-maleta"),
    say("Taquillero", "¿Algo más?", "Anything else?", "Say no, thank you.", ["No, gracias."]),
    say("Taquillero", "Buen viaje.", "Have a good trip.", "Say thank you.", ["Gracias."]),
  ], [
    say("Taquillero", "El tren tiene retraso.", "The train is delayed.", "Ask if there is a delay.", ["¿Hay retraso?"]),
    say("Taquillero", "Sí, diez minutos.", "Yes, ten minutes.", "Say you are going to catch the train.", ["Voy a coger el tren."]),
    repair("Taquillero", "Tiene que hacer transbordo.", "You have to change trains.", "travel-and-transport-transbordo"),
    say("Taquillero", "Sale del andén tres.", "It leaves from platform three.", "Ask for a ticket for the train, please.", ["Un billete para el tren, por favor."]),
    say("Taquillero", "Aquí tiene el billete.", "Here is the ticket.", "Say thank you.", ["Gracias."]),
    repair("Taquillero", "La maleta va aquí.", "The suitcase goes here.", "travel-and-transport-maleta"),
    say("Taquillero", "¿Está bien?", "Is that all right?", "Say okay.", ["Vale."]),
    say("Taquillero", "Buen viaje.", "Have a good trip.", "Say thank you.", ["Gracias."]),
  ]),
  course("at-the-hotel", "At the hotel", "Check in with a booking and collect the key.", null, 7, ["town-and-places-hotel", "travel-and-transport-reserva", "travel-and-transport-pasaporte", "the-home-habitacion", "the-home-llave"], [
    say("Recepcionista", "Buenas tardes.", "Good afternoon.", "Say you have a booking.", ["Tengo una reserva."]),
    say("Recepcionista", "¿Su nombre?", "Your name?", "Say your name is Ana.", ["Me llamo Ana."]),
    repair("Recepcionista", "El portero sube la maleta.", "The doorman takes the suitcase up.", "the-home-portero"),
    say("Recepcionista", "¿Me deja el pasaporte?", "May I have the passport?", "Say here is my passport.", ["Aquí está mi pasaporte."]),
    say("Recepcionista", "Es la habitación doce.", "It is room twelve.", "Ask them to bring you the key.", ["¿Me lo trae?"], {
      newWordIds: ["useful-verbs-me-lo"],
      grammarNote: "Me lo means it, to me. ¿Me lo trae? asks them to bring it to you.",
    }),
    repair("Recepcionista", "La calefacción está encendida.", "The heating is on.", "the-home-calefaccion"),
    say("Recepcionista", "Aquí tiene la llave.", "Here is the key.", "Say thank you.", ["Gracias."]),
    say("Recepcionista", "La habitación está arriba.", "The room is upstairs.", "Say okay.", ["Vale."]),
  ], [
    say("Recepcionista", "No veo la reserva.", "I cannot see the booking.", "Say you have a booking.", ["Tengo una reserva."]),
    say("Recepcionista", "¿El pasaporte, por favor?", "The passport, please?", "Say here is my passport.", ["Aquí está mi pasaporte."]),
    repair("Recepcionista", "Llame al portero.", "Call the doorman.", "the-home-portero"),
    say("Recepcionista", "Sí, hay una reserva.", "Yes, there is a booking.", "Ask them to bring you the key.", ["¿Me lo trae?"]),
    say("Recepcionista", "Es la habitación doce.", "It is room twelve.", "Say thank you.", ["Gracias."]),
    repair("Recepcionista", "¿Quiere calefacción?", "Do you want the heating on?", "the-home-calefaccion"),
    say("Recepcionista", "Aquí tiene la llave.", "Here is the key.", "Say thank you.", ["Gracias."]),
    say("Recepcionista", "Buenas noches.", "Good night.", "Say goodbye.", ["Adiós."]),
  ]),
  course("at-the-pharmacy", "At the pharmacy", "Say your head hurts and understand the answer.", null, 8, ["town-and-places-farmacia", "body-and-health-dolor", "body-and-health-cabeza", "body-and-health-pastilla", "body-and-health-receta"], [
    say("Farmacéutica", "Buenos días.", "Good morning.", "Say your head hurts.", ["Me duele la cabeza."]),
    say("Farmacéutica", "¿Tiene dolor de cabeza?", "Do you have a headache?", "Say yes.", ["Sí."]),
    repair("Farmacéutica", "¿Tiene alguna alergia?", "Do you have an allergy?", "body-and-health-alergia"),
    say("Farmacéutica", "Esta pastilla no necesita receta.", "This tablet does not need a prescription.", "Say thank you.", ["Gracias."]),
    say("Farmacéutica", "Una por la mañana.", "One in the morning.", "Ask how much it is.", ["¿Cuánto cuesta?"]),
    repair("Farmacéutica", "También hay jarabe.", "There is also syrup.", "body-and-health-jarabe"),
    say("Farmacéutica", "¿Quiere la pastilla?", "Do you want the tablet?", "Say yes, please.", ["Sí, por favor."]),
    say("Farmacéutica", "De nada.", "You're welcome.", "Say thank you.", ["Gracias."]),
  ], [
    say("Farmacéutica", "¿Qué le duele?", "What hurts?", "Say your head hurts.", ["Me duele la cabeza."]),
    say("Farmacéutica", "Esta pastilla necesita receta.", "This tablet needs a prescription.", "Say you do not have a prescription.", ["No tengo receta."]),
    repair("Farmacéutica", "¿Alguna alergia?", "Any allergy?", "body-and-health-alergia"),
    say("Farmacéutica", "Hay otra pastilla sin receta.", "There is another tablet without a prescription.", "Say yes, please.", ["Sí, por favor."]),
    say("Farmacéutica", "Aquí tiene.", "Here you are.", "Ask how much it is.", ["¿Cuánto cuesta?"]),
    repair("Farmacéutica", "El jarabe es para la tos.", "The syrup is for a cough.", "body-and-health-jarabe"),
    say("Farmacéutica", "¿Algo más?", "Anything else?", "Say no, thank you.", ["No, gracias."]),
    say("Farmacéutica", "Que se mejore.", "Get well.", "Say thank you.", ["Gracias."]),
  ]),
  course("making-plans", "Making plans", "Arrange to meet friends on Saturday.", "Spain uses vosotros for you plural among friends. Much of Latin America uses ustedes instead.", 9, ["free-time-quedar", "people-and-family-vosotros", "time-and-calendar-sabado", "time-and-calendar-tarde-hora", "everyday-essentials-vale", "everyday-essentials-hasta-luego"], [
    say("Luis", "¿Qué haces el sábado?", "What are you doing on Saturday?", "Ask if you can meet on Saturday afternoon.", ["¿Quedamos el sábado por la tarde?"]),
    say("Luis", "Vale.", "Okay.", "Ask if they are coming, using vosotros.", ["¿Venís vosotros?"]),
    repair("Luis", "¿En la terraza?", "On the terrace?", "free-time-terraza"),
    say("Luis", "Sí, nosotros vamos.", "Yes, we are going.", "Say okay.", ["Vale."]),
    say("Luis", "¿A qué hora?", "At what time?", "Say in the afternoon.", ["Por la tarde."]),
    repair("Luis", "¿Tienes entrada?", "Do you have a ticket?", "free-time-entrada-ocio"),
    say("Luis", "El sábado por la tarde.", "Saturday afternoon.", "Say see you on Saturday.", ["Hasta el sábado."]),
    say("Luis", "Hasta luego.", "See you later.", "Say see you later.", ["Hasta luego."]),
  ], [
    say("Luis", "El sábado no puedo.", "I cannot on Saturday.", "Ask if you can meet on Saturday afternoon.", ["¿Quedamos el sábado por la tarde?"]),
    say("Luis", "Por la tarde sí.", "In the afternoon, yes.", "Ask if they are coming, using vosotros.", ["¿Venís vosotros?"]),
    repair("Luis", "Mejor en la terraza.", "Better on the terrace.", "free-time-terraza"),
    say("Luis", "¿Dónde quedamos?", "Where shall we meet?", "Say in the afternoon.", ["Por la tarde."]),
    say("Luis", "Vale, por la tarde.", "Okay, in the afternoon.", "Say okay.", ["Vale."]),
    repair("Luis", "La entrada es cara.", "The ticket is expensive.", "free-time-entrada-ocio"),
    say("Luis", "Nos vemos el sábado.", "We see each other on Saturday.", "Say see you later.", ["Hasta luego."]),
    say("Luis", "Hasta luego.", "See you later.", "Say goodbye.", ["Adiós."]),
  ]),
  course("at-home", "At home", "Say you live in a flat and name the rooms.", "In Spain, a flat is un piso. The floor of a building is also un piso.", 10, ["the-home-piso", "the-home-cocina", "the-home-salon", "the-home-bano", "the-home-llave"], [
    say("Luis", "¿Dónde vives?", "Where do you live?", "Say you live in a small flat.", ["Vivo en un piso pequeño."]),
    say("Luis", "¿Tiene cocina?", "Does it have a kitchen?", "Say yes, it has a kitchen.", ["Sí, tiene cocina."]),
    repair("Luis", "¿Funciona la calefacción?", "Does the heating work?", "the-home-calefaccion"),
    say("Luis", "¿Y el salón?", "And the living room?", "Say yes, it has a living room.", ["Sí, tiene salón."]),
    say("Luis", "¿Dónde está el baño?", "Where is the bathroom?", "Say the bathroom is over there.", ["El baño está allí."]),
    repair("Luis", "¿Está el portero?", "Is the doorman there?", "the-home-portero"),
    say("Luis", "¿La llave?", "The key?", "Say the key is here.", ["La llave está aquí."]),
    say("Luis", "Gracias.", "Thank you.", "Say you're welcome.", ["De nada."]),
  ], [
    say("Luis", "No encuentro el baño.", "I cannot find the bathroom.", "Say the bathroom is over there.", ["El baño está allí."]),
    say("Luis", "¿Y la cocina?", "And the kitchen?", "Say yes, it has a kitchen.", ["Sí, tiene cocina."]),
    repair("Luis", "Hace frío. ¿La calefacción?", "It is cold. The heating?", "the-home-calefaccion"),
    say("Luis", "El salón está aquí.", "The living room is here.", "Say you live in a small flat.", ["Vivo en un piso pequeño."]),
    say("Luis", "¿Dónde está la llave?", "Where is the key?", "Say the key is here.", ["La llave está aquí."]),
    repair("Luis", "Se la pido al portero.", "I'll ask the doorman for it.", "the-home-portero"),
    say("Luis", "Vale.", "Okay.", "Say the key is here.", ["La llave está aquí."]),
    say("Luis", "Gracias.", "Thank you.", "Say you're welcome.", ["De nada."]),
  ]),
  course("at-the-office", "At the office", "Talk about the computer and the phone at work.", "Spain says ordenador and móvil. Much of Latin America says computadora and celular.", 11, ["work-and-study-oficina", "work-and-study-ordenador", "work-and-study-movil", "work-and-study-mensaje", "work-and-study-trabajo"], [
    say("Jefe", "¿Estás en la oficina?", "Are you in the office?", "Say yes, you are in the office.", ["Sí, estoy en la oficina."]),
    say("Jefe", "El ordenador no funciona.", "The computer does not work.", "Say your phone does work.", ["Mi móvil sí funciona."]),
    repair("Jefe", "Hay una reunión ahora.", "There is a meeting now.", "work-and-study-reunion"),
    say("Jefe", "¿Hay un mensaje?", "Is there a message?", "Say yes, there is a message.", ["Sí, hay un mensaje."]),
    say("Jefe", "¿De quién?", "From whom?", "Say it is from work.", ["Es del trabajo."]),
    repair("Jefe", "Mira el adjunto.", "Look at the attachment.", "work-and-study-adjunto"),
    say("Jefe", "Vale.", "Okay.", "Say okay.", ["Vale."]),
    say("Jefe", "Gracias.", "Thank you.", "Say you're welcome.", ["De nada."]),
  ], [
    say("Jefe", "No estoy en la oficina.", "I am not in the office.", "Say yes, you are in the office.", ["Sí, estoy en la oficina."]),
    say("Jefe", "¿El móvil funciona?", "Does the phone work?", "Say your phone does work.", ["Mi móvil sí funciona."]),
    repair("Jefe", "La reunión es a las diez.", "The meeting is at ten.", "work-and-study-reunion"),
    say("Jefe", "El ordenador no funciona.", "The computer does not work.", "Say there is a message.", ["Sí, hay un mensaje."]),
    say("Jefe", "Léelo, por favor.", "Read it, please.", "Say okay.", ["Vale."]),
    repair("Jefe", "El adjunto no abre.", "The attachment does not open.", "work-and-study-adjunto"),
    say("Jefe", "¿Puedes llamar?", "Can you call?", "Say yes.", ["Sí."]),
    say("Jefe", "Gracias.", "Thank you.", "Say you're welcome.", ["De nada."]),
  ]),
  course("the-weekend", "The weekend", "Talk about the weekend and say goodbye.", null, 12, ["time-and-calendar-fin-de-semana", "time-and-calendar-hoy", "time-and-calendar-manana", "weather-and-nature-sol", "work-and-study-trabajo", "everyday-essentials-hasta-luego"], [
    say("Luis", "¿Qué tal el fin de semana?", "How was the weekend?", "Say very well, thank you.", ["Muy bien, gracias."]),
    say("Luis", "¿Qué hiciste?", "What did you do?", "Say you went to the museum yesterday.", ["Ayer fui al museo."], {
      newWordIds: ["useful-verbs-fui", "time-and-calendar-ayer"],
      grammarNote: "Fui is the past of ir, to go. Ayer fui al museo means yesterday I went to the museum.",
    }),
    repair("Luis", "Anoche llovió.", "Last night it rained.", "time-and-calendar-anoche"),
    say("Luis", "Hoy hace sol.", "It is sunny today.", "Say it is sunny today.", ["Hoy hace sol."]),
    say("Luis", "¿Y mañana?", "And tomorrow?", "Say you work tomorrow.", ["Mañana trabajo."]),
    repair("Luis", "Está nublado en el norte.", "It is cloudy in the north.", "weather-and-nature-nublado"),
    say("Luis", "Vale.", "Okay.", "Say see you later.", ["Hasta luego."]),
    say("Luis", "Hasta luego.", "See you later.", "Say goodbye.", ["Adiós."]),
  ], [
    say("Luis", "El fin de semana trabajo.", "I work at the weekend.", "Say you work tomorrow.", ["Mañana trabajo."]),
    say("Luis", "¿Ayer también?", "Yesterday too?", "Say you went to the museum yesterday.", ["Ayer fui al museo."]),
    repair("Luis", "Anoche no salí.", "Last night I did not go out.", "time-and-calendar-anoche"),
    say("Luis", "Hoy hace sol.", "It is sunny today.", "Say it is sunny today.", ["Hoy hace sol."]),
    say("Luis", "Qué bien.", "How nice.", "Say very well, thank you.", ["Muy bien, gracias."]),
    repair("Luis", "Mañana está nublado.", "Tomorrow it is cloudy.", "weather-and-nature-nublado"),
    say("Luis", "¿Quedamos?", "Shall we meet?", "Say see you later.", ["Hasta luego."]),
    say("Luis", "Hasta luego.", "See you later.", "Say goodbye.", ["Adiós."]),
  ]),
]

const all = [...scenes, ...rest]
const words = new Map()
for (const file of readdirSync(vocabDir)) {
  if (!file.endsWith(".json")) continue
  const data = JSON.parse(readFileSync(join(vocabDir, file), "utf8"))
  for (const word of data.words) words.set(word.id, word)
}

for (const situation of all) {
  const file = join(root, "content/scenarios", `${String(situation.sortOrder).padStart(2, "0")}-${situation.id}.json`)
  const phrases = situation.phrases.map((wordId) => {
    const word = words.get(wordId)
    if (!word) throw new Error(`Missing phrase ${wordId}`)
    return { wordId, spanish: word.spanish, english: word.english }
  })
  const body = {
    id: situation.id,
    title: situation.title,
    aim: situation.aim,
    spainNote: situation.spainNote,
    sortOrder: situation.sortOrder,
    phrases,
    scenes: situation.scenes.map((scene) => ({
      id: scene.id,
      title: scene.title,
      replies: scene.replies.map((reply, index) => ({
        id: `${scene.id}-${index + 1}`,
        ...reply,
      })),
    })),
  }
  writeFileSync(file, `${JSON.stringify(body, null, 2)}\n`)
}

console.log(`Wrote ${all.length} situations.`)
