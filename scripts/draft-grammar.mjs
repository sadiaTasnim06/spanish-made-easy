import { writeFileSync } from "node:fs"
import { join } from "node:path"

const root = new URL("../content/", import.meta.url).pathname

function write(dir, name, value) {
  writeFileSync(join(root, dir, name), `${JSON.stringify(value, null, 2)}\n`)
}

function examples(pairs) {
  return pairs.map(([spanish, english], sortOrder) => ({ spanish, english, sortOrder }))
}

function understand(topicId, items) {
  return items.map(([prompt, right, wrong, explanation, translation], index) => ({
    id: `${topicId}-understand-${index + 1}`,
    topicId,
    kind: "understand",
    prompt,
    choices: [right, wrong],
    acceptedAnswers: [right],
    explanation,
    sortOrder: index,
    translation,
  }))
}

function tiles(topicId, kind, items, start) {
  return items.map(([prompt, answer, explanation, translation], index) => ({
    id: `${topicId}-${kind}-${index + 1}`,
    topicId,
    kind,
    prompt,
    tokens: answer.replace(/[¿?¡!.,]/g, " ").split(/\s+/).filter(Boolean),
    acceptedAnswers: [answer],
    explanation,
    sortOrder: start + index,
    translation,
  }))
}

const preteriteExamples = examples([
  ["Ayer fui al museo.", "Yesterday I went to the museum."],
  ["Ayer fui al banco.", "Yesterday I went to the bank."],
  ["Ayer fui al parque.", "Yesterday I went to the park."],
  ["Ayer fui a la estación.", "Yesterday I went to the station."],
  ["Fui al museo.", "I went to the museum."],
  ["Fui al banco.", "I went to the bank."],
  ["No fui ayer.", "I did not go yesterday."],
  ["Ayer fui a casa.", "Yesterday I went home."],
])

write("grammar", "preterite.json", {
  id: "preterite",
  title: "The past: fui",
  sortOrder: 21,
  prerequisiteId: "time",
  explanation:
    "Fui is the past of ir for I. It says you went. Ayer puts it yesterday: Ayer fui al museo.\n\nA plus el becomes al. Ayer fui a la estación keeps a la because la does not contract.",
  commonMistake: "Saying yo fue or ayer voy for something that already happened. For I went, the form is fui.",
  examples: preteriteExamples,
})

write("sentence-patterns", "preterite.json", [
  {
    id: "preterite-ayer",
    topicId: "preterite",
    title: "I went yesterday",
    frame: "ayer + fui + al or a la + place",
    slots: [
      { name: "time", description: "ayer", wordIds: ["time-and-calendar-ayer"] },
      { name: "verb", description: "fui", wordIds: ["useful-verbs-fui"] },
      { name: "place", description: "a place", wordIds: ["town-and-places-museo", "town-and-places-banco"] },
    ],
    sortOrder: 0,
  },
  {
    id: "preterite-place",
    topicId: "preterite",
    title: "I went to a place",
    frame: "fui + al or a la + place",
    slots: [
      { name: "verb", description: "fui", wordIds: ["useful-verbs-fui"] },
      { name: "place", description: "a place", wordIds: ["town-and-places-museo", "town-and-places-parque"] },
    ],
    sortOrder: 1,
  },
])

write("exercises", "preterite.json", [
  ...understand("preterite", [
    ["Which sentence says you went to the museum yesterday?", "Ayer fui al museo.", "Ayer voy al museo.", "Fui is the past. Voy is the present.", "Yesterday I went to the museum."],
    ["Which sentence says you went to the bank?", "Ayer fui al banco.", "Ayer fue al banco.", "For I, the past of ir is fui.", "Yesterday I went to the bank."],
    ["Which sentence says you did not go yesterday?", "No fui ayer.", "No voy ayer.", "Ayer with fui is the past.", "I did not go yesterday."],
    ["Which sentence says you went home yesterday?", "Ayer fui a casa.", "Ayer soy a casa.", "Going uses fui, not soy.", "Yesterday I went home."],
  ]),
  ...tiles("preterite", "construct", [
    ["Build: yesterday I went to the museum.", "Ayer fui al museo.", "Ayer, then fui, then al museo.", "Yesterday I went to the museum."],
    ["Build: yesterday I went to the bank.", "Ayer fui al banco.", "A and el become al.", "Yesterday I went to the bank."],
    ["Build: I went to the park.", "Fui al parque.", "Fui already says I went.", "I went to the park."],
    ["Build: I did not go yesterday.", "No fui ayer.", "No comes before fui.", "I did not go yesterday."],
  ], 4),
  ...tiles("preterite", "apply", [
    ["You went to the museum yesterday. Say it.", "Ayer fui al museo.", "Use fui, not voy.", "Yesterday I went to the museum."],
    ["You went to the station yesterday. Say it.", "Ayer fui a la estación.", "La does not contract.", "Yesterday I went to the station."],
    ["You went to the park. Say it.", "Fui al parque.", "Al is a plus el.", "I went to the park."],
    ["You did not go yesterday. Say it.", "No fui ayer.", "No fui is I did not go.", "I did not go yesterday."],
  ], 8),
])

write("grammar", "object-pronouns.json", {
  id: "object-pronouns",
  title: "Me lo",
  sortOrder: 22,
  prerequisiteId: "preterite",
  explanation:
    "Me lo means it, to me. The person comes before the thing: me, then lo.\n\n¿Me lo trae? asks someone to bring it to you. ¿Me lo da? asks them to give it to you.",
  commonMistake: "Saying lo me. The person comes first: me lo.",
  examples: examples([
    ["¿Me lo trae?", "Can you bring it to me?"],
    ["¿Me lo da?", "Can you give it to me?"],
    ["Me lo trae.", "He brings it to me."],
    ["Me lo da.", "She gives it to me."],
    ["No me lo da.", "She does not give it to me."],
    ["¿Me lo trae, por favor?", "Can you bring it to me, please?"],
    ["Ana me lo da.", "Ana gives it to me."],
    ["¿Me lo deja?", "Can you leave it for me?"],
  ]),
})

write("sentence-patterns", "object-pronouns.json", [
  {
    id: "object-pronouns-bring",
    topicId: "object-pronouns",
    title: "Bring it to me",
    frame: "me lo + trae or da",
    slots: [
      { name: "pronouns", description: "me lo", wordIds: ["useful-verbs-me-lo"] },
      { name: "thing", description: "the thing they bring", wordIds: ["food-and-drink-cafe", "the-home-llave"] },
    ],
    sortOrder: 0,
  },
  {
    id: "object-pronouns-give",
    topicId: "object-pronouns",
    title: "Give it to me",
    frame: "¿me lo da?",
    slots: [{ name: "pronouns", description: "me lo", wordIds: ["useful-verbs-me-lo"] }],
    sortOrder: 1,
  },
])

write("exercises", "object-pronouns.json", [
  ...understand("object-pronouns", [
    ["Which sentence asks them to bring it to you?", "¿Me lo trae?", "¿Lo me trae?", "Me comes before lo.", "Can you bring it to me?"],
    ["Which sentence asks them to give it to you?", "¿Me lo da?", "¿Me da lo?", "The two little words stay together: me lo.", "Can you give it to me?"],
    ["Which sentence says she does not give it to you?", "No me lo da.", "No lo me da.", "No comes first, then me lo.", "She does not give it to me."],
    ["Which sentence says Ana gives it to you?", "Ana me lo da.", "Ana lo me da.", "Me lo stays in that order.", "Ana gives it to me."],
  ]),
  ...tiles("object-pronouns", "construct", [
    ["Build: can you bring it to me?", "¿Me lo trae?", "Me, then lo, then trae.", "Can you bring it to me?"],
    ["Build: can you give it to me?", "¿Me lo da?", "Da is the polite he or she form.", "Can you give it to me?"],
    ["Build: she does not give it to me.", "No me lo da.", "No comes before me lo.", "She does not give it to me."],
    ["Build: Ana gives it to me.", "Ana me lo da.", "The name comes first.", "Ana gives it to me."],
  ], 4),
  ...tiles("object-pronouns", "apply", [
    ["Ask them to bring it to you.", "¿Me lo trae?", "Use me lo.", "Can you bring it to me?"],
    ["Ask them to give it to you.", "¿Me lo da?", "Me comes before lo.", "Can you give it to me?"],
    ["Say she does not give it to you.", "No me lo da.", "No me lo da.", "She does not give it to me."],
    ["Ask them to bring it, and say please.", "¿Me lo trae, por favor?", "Por favor goes at the end.", "Can you bring it to me, please?"],
  ], 8),
])

write("grammar", "por-para.json", {
  id: "por-para",
  title: "Por and para",
  sortOrder: 23,
  prerequisiteId: "object-pronouns",
  explanation:
    "Por says why, or the cause. Gracias por el café thanks someone for the coffee.\n\nPara says who it is for, or the purpose. Es para Ana means it is for Ana. Para el tren is for the train, as in a ticket for the train.",
  commonMistake: "Using por for the person who receives something. Es para Ana, not es por Ana, when the juice is for her.",
  examples: examples([
    ["Gracias por el café.", "Thank you for the coffee."],
    ["Gracias por el zumo.", "Thank you for the juice."],
    ["Es para Ana.", "It is for Ana."],
    ["El zumo es para Ana.", "The juice is for Ana."],
    ["Un billete para el tren.", "A ticket for the train."],
    ["Gracias por la ayuda.", "Thank you for the help."],
    ["Es para hoy.", "It is for today."],
    ["Por el parque.", "Through the park."],
  ]),
})

write("sentence-patterns", "por-para.json", [
  {
    id: "por-para-thanks",
    topicId: "por-para",
    title: "Thanks for something",
    frame: "gracias por + the thing",
    slots: [
      { name: "por", description: "por", wordIds: ["useful-verbs-por"] },
      { name: "thing", description: "what you thank them for", wordIds: ["food-and-drink-cafe", "food-and-drink-zumo"] },
    ],
    sortOrder: 0,
  },
  {
    id: "por-para-recipient",
    topicId: "por-para",
    title: "For someone",
    frame: "es para + person",
    slots: [{ name: "para", description: "para", wordIds: ["useful-verbs-para"] }],
    sortOrder: 1,
  },
])

write("exercises", "por-para.json", [
  ...understand("por-para", [
    ["Which sentence thanks them for the coffee?", "Gracias por el café.", "Gracias para el café.", "Thanks for a thing uses por.", "Thank you for the coffee."],
    ["Which sentence says the juice is for Ana?", "El zumo es para Ana.", "El zumo es por Ana.", "The person who receives it uses para.", "The juice is for Ana."],
    ["Which sentence asks for a ticket for the train?", "Un billete para el tren.", "Un billete por el tren.", "A ticket for a destination uses para.", "A ticket for the train."],
    ["Which sentence says through the park?", "Por el parque.", "Para el parque.", "Through a place uses por.", "Through the park."],
  ]),
  ...tiles("por-para", "construct", [
    ["Build: thank you for the coffee.", "Gracias por el café.", "Por, not para.", "Thank you for the coffee."],
    ["Build: it is for Ana.", "Es para Ana.", "Para names who receives it.", "It is for Ana."],
    ["Build: thank you for the juice.", "Gracias por el zumo.", "Por the thing.", "Thank you for the juice."],
    ["Build: a ticket for the train.", "Un billete para el tren.", "Para the train.", "A ticket for the train."],
  ], 4),
  ...tiles("por-para", "apply", [
    ["Thank them for the coffee.", "Gracias por el café.", "Use por.", "Thank you for the coffee."],
    ["Say the juice is for Ana.", "El zumo es para Ana.", "Use para.", "The juice is for Ana."],
    ["Ask for a ticket for the train.", "Un billete para el tren.", "Para el tren.", "A ticket for the train."],
    ["Thank them for the juice.", "Gracias por el zumo.", "Por el zumo.", "Thank you for the juice."],
  ], 8),
])

console.log("Wrote preterite, object pronouns, and por/para.")
