// Ember Market card catalogue: four spice families, each with its own
// colour, shape and job, so a card reads at thumbnail size.
export const FAMILIES = {
  chili:    { name: "Chili",    shape: "flame",   color: "#c93a22", soft: "#f6d9cf", beats: "basil",    tag: "Burns" },
  turmeric: { name: "Turmeric", shape: "sun",     color: "#b97a06", soft: "#f7e7bd", beats: "chili",    tag: "Guards" },
  basil:    { name: "Basil",    shape: "leaf",    color: "#2e7d4f", soft: "#d7ecd9", beats: "tamarind", tag: "Heals" },
  tamarind: { name: "Tamarind", shape: "diamond", color: "#7a3b5e", soft: "#eed9e4", beats: "turmeric", tag: "Sours" },
};
export const FAMILY_ORDER = ["chili", "turmeric", "basil", "tamarind"];

// effect kinds: damage, shield, heal, draw, heat, coins, weaken, burn
export const CARD_POOL = [
  { id: "rawit",    name: "Rawit Spark",    family: "chili",    cost: 0, price: 2, art: "spark",  text: "Deal 2 damage.",            effects: [{ kind: "damage", n: 2 }] },
  { id: "sambal",   name: "Sambal Slam",    family: "chili",    cost: 1, price: 3, art: "mortar", text: "Deal 4 damage.",            effects: [{ kind: "damage", n: 4 }] },
  { id: "rendang",  name: "Rendang Blaze",  family: "chili",    cost: 2, price: 5, art: "pot",    text: "Deal 6 damage. Burn 2.",    effects: [{ kind: "damage", n: 6 }, { kind: "burn", n: 2 }] },
  { id: "lava",     name: "Lava Ladle",     family: "chili",    cost: 3, price: 7, art: "ladle",  text: "Deal 9 damage.",            effects: [{ kind: "damage", n: 9 }] },
  { id: "ember",    name: "Ember Toss",     family: "chili",    cost: 1, price: 3, art: "ember",  text: "Deal 3. Gain 1 heat.",      effects: [{ kind: "damage", n: 3 }, { kind: "heat", n: 1 }] },
  { id: "kunyit",   name: "Golden Guard",   family: "turmeric", cost: 1, price: 3, art: "shield", text: "Gain 5 shield.",            effects: [{ kind: "shield", n: 5 }] },
  { id: "jamu",     name: "Jamu Shield",    family: "turmeric", cost: 2, price: 5, art: "bowl",   text: "Gain 8 shield, 2 coins.",   effects: [{ kind: "shield", n: 8 }, { kind: "coins", n: 2 }] },
  { id: "suncoin",  name: "Sun Coin",       family: "turmeric", cost: 0, price: 2, art: "coin",   text: "Gain 3 coins.",             effects: [{ kind: "coins", n: 3 }] },
  { id: "gilded",   name: "Gilded Mortar",  family: "turmeric", cost: 2, price: 5, art: "mortar", text: "Deal 3. Gain 5 shield.",    effects: [{ kind: "damage", n: 3 }, { kind: "shield", n: 5 }] },
  { id: "aegis",    name: "Turmeric Aegis", family: "turmeric", cost: 3, price: 7, art: "sun",    text: "Gain 12 shield.",           effects: [{ kind: "shield", n: 12 }] },
  { id: "kemangi",  name: "Kemangi Breeze", family: "basil",    cost: 1, price: 3, art: "leaf",   text: "Heal 4. Draw 1.",           effects: [{ kind: "heal", n: 4 }, { kind: "draw", n: 1 }] },
  { id: "lalap",    name: "Lalap Basket",   family: "basil",    cost: 0, price: 2, art: "basket", text: "Draw 2 cards.",             effects: [{ kind: "draw", n: 2 }] },
  { id: "soto",     name: "Soto Steam",     family: "basil",    cost: 2, price: 5, art: "bowl",   text: "Heal 7.",                   effects: [{ kind: "heal", n: 7 }] },
  { id: "garden",   name: "Garden Snip",    family: "basil",    cost: 1, price: 4, art: "snip",   text: "Deal 2. Heal 3.",           effects: [{ kind: "damage", n: 2 }, { kind: "heal", n: 3 }] },
  { id: "feast",    name: "Green Feast",    family: "basil",    cost: 3, price: 7, art: "feast",  text: "Heal 6. Draw 2.",           effects: [{ kind: "heal", n: 6 }, { kind: "draw", n: 2 }] },
  { id: "asam",     name: "Sour Splash",    family: "tamarind", cost: 1, price: 3, art: "splash", text: "Deal 3. Weaken her by 2.",  effects: [{ kind: "damage", n: 3 }, { kind: "weaken", n: 2 }] },
  { id: "pickpocket", name: "Market Pickpocket", family: "tamarind", cost: 1, price: 4, art: "hand", text: "Steal 3 coins. Deal 2.", effects: [{ kind: "coins", n: 3 }, { kind: "damage", n: 2 }] },
  { id: "tamarindstorm", name: "Tamarind Storm", family: "tamarind", cost: 3, price: 7, art: "storm", text: "Deal 7. Weaken her by 3.", effects: [{ kind: "damage", n: 7 }, { kind: "weaken", n: 3 }] },
  { id: "sourshield", name: "Sour Peel Wall", family: "tamarind", cost: 2, price: 5, art: "wall", text: "Gain 6 shield. Weaken 2.", effects: [{ kind: "shield", n: 6 }, { kind: "weaken", n: 2 }] },
  { id: "quicklime", name: "Quicklime Fizz", family: "tamarind", cost: 0, price: 2, art: "fizz",  text: "Gain 1 heat. Draw 1.",      effects: [{ kind: "heat", n: 1 }, { kind: "draw", n: 1 }] },
  { id: "betel",    name: "Betel Chew",     family: "basil",    cost: 1, price: 3, art: "leaf",   text: "Gain 2 heat.",              effects: [{ kind: "heat", n: 2 }] },
  { id: "charcoal", name: "Charcoal Heart", family: "chili",    cost: 2, price: 5, art: "heart",  text: "Deal 4. Heal 3.",           effects: [{ kind: "damage", n: 4 }, { kind: "heal", n: 3 }] },
  { id: "ledger",   name: "Spice Ledger",   family: "turmeric", cost: 1, price: 4, art: "book",   text: "Draw 1. Gain 3 coins.",     effects: [{ kind: "draw", n: 1 }, { kind: "coins", n: 3 }] },
  { id: "sourbite", name: "Sour Bite",      family: "tamarind", cost: 2, price: 5, art: "bite",   text: "Deal 5. Draw 1.",           effects: [{ kind: "damage", n: 5 }, { kind: "draw", n: 1 }] },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

export function startingDeckIds() {
  return [
    "rawit", "sambal", "sambal", "ember", "charcoal",
    "kunyit", "kunyit", "suncoin", "ledger",
    "kemangi", "lalap", "garden", "betel",
    "asam", "pickpocket", "quicklime", "sourbite",
    "rendang", "jamu", "soto",
  ];
}

export function rivalDeckIds() {
  return [
    "sambal", "sambal", "ember", "rendang", "rawit",
    "kunyit", "jamu", "gilded", "suncoin",
    "kemangi", "garden", "soto", "lalap",
    "asam", "sourbite", "sourshield", "pickpocket",
    "lava", "aegis", "feast", "tamarindstorm",
  ];
}

export function familyBeats(a, b) {
  return FAMILIES[a] && FAMILIES[a].beats === b;
}

export function cardPower(card) {
  return card.effects.reduce((sum, e) => sum + e.n, 0);
}
