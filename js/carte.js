/* =========================================================
   LA CARTE DU CROISSANT ROSE
   ---------------------------------------------------------
   C'est ICI que l'on modifie les produits et les prix.
   Les prix des boissons viennent de la carte du café.
   Tant qu'un texte vaut "[À COMPLÉTER]" ou "[À CONFIRMER]",
   il s'affiche dans une étiquette rose bien visible.

   Pour ajouter un produit : copier une ligne { nom: ..., prix: ... },
   la coller juste en dessous et changer le texte.
   ========================================================= */

/* --- Les 6 cartes de l'aperçu (avec photo) --- */
window.CARTE = [
  {
    id: "petit-dej",
    photo: "croissants",
    titre: { fr: "Viennoiseries & petit-déj", en: "Pastries & breakfast" },
    description: {
      fr: "Croissant, pain au chocolat et un cappuccino en terrasse.",
      en: "Croissant, pain au chocolat and a cappuccino on the terrace."
    },
    produits: [
      { nom: { fr: "Pour les fêtes : gaufres et sablés de Noël", en: "For the holidays: waffles and Christmas shortbread" }, prix: "", jusquAu: "2026-12-31" },
      { nom: { fr: "Café crème", en: "Café crème" }, prix: "3,20 €" },
      { nom: { fr: "Chocolat chaud", en: "Hot chocolate" }, prix: "3,80 €" },
      { nom: { fr: "Café gourmand (café, glace, douceurs du jour)", en: "Café gourmand (coffee, ice cream, sweets of the day)" }, prix: "7,50 €" }
    ]
  },
  {
    id: "sandwichs",
    photo: "sandwichs",
    titre: { fr: "Sandwichs, paninis & wraps", en: "Sandwiches, paninis & wraps" },
    description: {
      fr: "Baguettes garnies, paninis chauds et wraps, sur place ou à emporter. Carte de fidélité : 8 sandwichs achetés, le 9e offert.",
      en: "Filled baguettes, hot paninis and wraps, to eat in or take away. Loyalty card: buy 8 sandwiches, get the 9th free."
    },
    produits: [
      { nom: { fr: "Jambon beurre", en: "Ham & butter baguette" }, prix: "4,20 €" },
      { nom: { fr: "Club poulet", en: "Chicken club" }, prix: "4,80 €" },
      { nom: { fr: "Pan-bagnat", en: "Pan-bagnat (Niçoise sandwich)" }, prix: "5,80 €" },
      { nom: { fr: "Panini", en: "Panini" }, prix: "5,50 €" }
    ]
  },
  {
    id: "salades",
    photo: "salades",
    titre: { fr: "Salades & wraps", en: "Salads & wraps" },
    description: {
      fr: "Six salades à 8 € sur une base salade, tomates, œufs et olives, et des wraps garnis.",
      en: "Six salads at €8 on a base of lettuce, tomatoes, eggs and olives, plus filled wraps."
    },
    produits: [
      { nom: { fr: "La Niçoise", en: "La Niçoise" }, prix: "8,00 €" },
      { nom: { fr: "La Cheesy Love", en: "La Cheesy Love" }, prix: "8,00 €" },
      { nom: { fr: "La Poulette gourmande", en: "La Poulette gourmande" }, prix: "8,00 €" },
      { nom: { fr: "Wrap", en: "Wrap" }, prix: "7,00 €" }
    ]
  },
  {
    id: "chaud",
    photo: "rose",
    titre: { fr: "Cafés, chocolats & thés", en: "Coffee, hot chocolate & tea" },
    description: {
      fr: "Du petit noir au chocolat viennois, et une belle carte de thés.",
      en: "From espresso to Viennese hot chocolate, plus a fine tea list."
    },
    produits: [
      { nom: { fr: "Café", en: "Espresso" }, prix: "1,70 €" },
      { nom: { fr: "Cappuccino", en: "Cappuccino" }, prix: "4,00 €" },
      { nom: { fr: "Chocolat viennois", en: "Viennese hot chocolate" }, prix: "4,50 €" },
      { nom: { fr: "Thés et infusions", en: "Teas and herbal teas" }, prix: "3,00 €" }
    ]
  },
  {
    id: "apero",
    photo: "terrasse",
    titre: { fr: "Bières, vins & apéritifs", en: "Beers, wines & aperitifs" },
    description: {
      fr: "La pression ou un verre de rosé de Provence en terrasse.",
      en: "Draught beer or a glass of Provence rosé on the terrace."
    },
    produits: [
      { nom: { fr: "Vin chaud (jusqu’à fin décembre)", en: "Mulled wine (until the end of December)" }, prix: "4,20 €", jusquAu: "2026-12-31" },
      { nom: { fr: "Pression 25 cl", en: "Draught beer 25 cl" }, prix: "3,50 €" },
      { nom: { fr: "Pinte 50 cl", en: "Pint 50 cl" }, prix: "6,80 €" },
      { nom: { fr: "Verre de vin 15 cl", en: "Glass of wine 15 cl" }, prix: "4,00 €" },
      { nom: { fr: "Aperol Spritz", en: "Aperol Spritz" }, prix: "9,50 €" }
    ]
  },
  {
    id: "frais",
    photo: "devanture",
    titre: { fr: "Jus, sodas & sirops", en: "Juices, sodas & syrups" },
    description: {
      fr: "Fruits pressés, jus Granini, sodas bien frais et sirops à l’eau.",
      en: "Freshly squeezed juice, Granini juices, cold sodas and syrups."
    },
    produits: [
      { nom: { fr: "Orange ou citron pressé", en: "Fresh orange or lemon juice" }, prix: "5,00 €" },
      { nom: { fr: "Jus de fruits Granini 25 cl", en: "Granini fruit juice 25 cl" }, prix: "3,50 €" },
      { nom: { fr: "Soda 33 cl", en: "Soda 33 cl" }, prix: "2,50 €" },
      { nom: { fr: "Sirop à l’eau", en: "Syrup with water" }, prix: "2,50 €" }
    ]
  }
];

/* --- La carte complète (section « Voir toute la carte ») : sandwichs puis boissons --- */
window.CARTE_BOISSONS = [
  {
    titre: { fr: "Pour les fêtes", en: "Holiday specials" },
    jusquAu: "2026-12-31",
    note: {
      fr: "Jusqu’à fin décembre.",
      en: "Until the end of December."
    },
    produits: [
      ["Vin chaud", "Mulled wine", "4,20 €"],
      ["Gaufres", "Waffles", ""],
      ["Sablés de Noël", "Christmas shortbread", ""]
    ]
  },
  {
    titre: { fr: "Sandwichs", en: "Sandwiches" },
    note: {
      fr: "Carte de fidélité : 8 sandwichs achetés, le 9e offert.",
      en: "Loyalty card: buy 8 sandwiches, get the 9th free."
    },
    produits: [
      ["Jambon beurre", "Ham & butter", "4,20 €"],
      ["Fromage beurre", "Cheese & butter", "4,20 €"],
      ["Saucisson beurre", "Saucisson & butter", "4,20 €"],
      ["Jambon gruyère", "Ham & gruyère", "4,80 €"],
      ["Jambon cru beurre", "Cured ham & butter", "4,80 €"],
      ["Club jambon", "Ham club", "4,80 €"],
      ["Club thon", "Tuna club", "4,80 €"],
      ["Club poulet", "Chicken club", "4,80 €"],
      ["Provençal : salade, mozzarella, tomates confites, olives", "Provençal: lettuce, mozzarella, sun-dried tomatoes, olives", "4,80 €"],
      ["Montagnard : salade, jambon cru, chèvre, noix", "Mountain: lettuce, cured ham, goat cheese, walnuts", "4,80 €"],
      ["Rustique trois fromages : salade, tomate, mozzarella, gruyère, chèvre", "Rustic three cheeses: lettuce, tomato, mozzarella, gruyère, goat cheese", "4,80 €"],
      ["Rustique jambon cru : salade, tomate, mozzarella, basilic, jambon cru", "Rustic cured ham: lettuce, tomato, mozzarella, basil, cured ham", "4,80 €"],
      ["Pan-bagnat : salade, tomate, œuf, thon, concombre, poivron, oignon, olives", "Pan-bagnat: lettuce, tomato, egg, tuna, cucumber, pepper, onion, olives", "5,80 €"]
    ]
  },
  {
    titre: { fr: "Paninis & wraps", en: "Paninis & wraps" },
    note: {
      fr: "Panini tomate, mozzarella, basilic, et au choix : 3 fromages, poulet, jambon, saucisse, steak ou végétarien.",
      en: "Tomato, mozzarella and basil panini, with your choice of: 3 cheeses, chicken, ham, sausage, steak or vegetarian."
    },
    produits: [
      ["Panini", "Panini", "5,50 €"],
      ["Wrap", "Wrap", "7,00 €"]
    ]
  },
  {
    titre: { fr: "Salades", en: "Salads" },
    note: {
      fr: "Toutes nos salades sont à 8,00 €, sur une base salade, tomates, œufs et olives.",
      en: "All our salads are €8.00, on a base of lettuce, tomatoes, eggs and olives."
    },
    produits: [
      ["La Parisienne : emmental, jambon blanc", "La Parisienne: emmental, cooked ham", "8,00 €"],
      ["L’Italienne : mozzarella, jambon cru, basilic", "L’Italienne: mozzarella, cured ham, basil", "8,00 €"],
      ["La Cheesy Love : mozzarella, emmental, chèvre, croûtons, noix, tomates confites, herbes de Provence", "La Cheesy Love: mozzarella, emmental, goat cheese, croutons, walnuts, sun-dried tomatoes, herbes de Provence", "8,00 €"],
      ["La Poulette gourmande : emmental, poulet", "La Poulette gourmande: emmental, chicken", "8,00 €"],
      ["La Provençale : mozzarella, tomates confites", "La Provençale: mozzarella, sun-dried tomatoes", "8,00 €"],
      ["La Niçoise : thon, concombre, poivron, oignon, anchois", "La Niçoise: tuna, cucumber, pepper, onion, anchovies", "8,00 €"]
    ]
  },
  {
    titre: { fr: "Snack", en: "Snacks" },
    note: {
      fr: "Premier prix à emporter, second prix sur place.",
      en: "First price to take away, second price to eat in."
    },
    produits: [
      ["Pizza, la part", "Slice of pizza", "3,00 € / 3,50 €"],
      ["Quiche lorraine", "Quiche lorraine", "4,20 € / 4,80 €"],
      ["Tarte aux poireaux", "Leek tart", "4,20 € / 4,80 €"],
      ["Quiche du jour", "Quiche of the day", "4,20 € / 4,80 €"],
      ["Croque-monsieur", "Croque-monsieur (toasted ham & cheese)", "4,20 € / 4,80 €"],
      ["Croque-saumon", "Salmon croque", "4,80 € / 5,50 €"],
      ["Croque salade", "Croque-monsieur with salad", "7,80 € / 9,00 €"],
      ["Croque-saumon salade", "Salmon croque with salad", "8,20 € / 9,40 €"],
      ["Petites frites", "Small fries", "3,50 € / 4,00 €"],
      ["Grandes frites", "Large fries", "4,50 € / 5,00 €"],
      ["Saucisses frites", "Sausages & fries", "6,00 € / 7,50 €"]
    ]
  },
  {
    titre: { fr: "Boissons chaudes", en: "Hot drinks" },
    produits: [
      ["Café", "Espresso", "1,70 €"],
      ["Noisette", "Noisette (espresso with a dash of milk)", "1,80 €"],
      ["Décaféiné", "Decaf", "1,80 €"],
      ["Café américain", "Americano", "2,00 €"],
      ["Café crème", "Café crème", "3,20 €"],
      ["Double expresso", "Double espresso", "3,40 €"],
      ["Chocolat chaud", "Hot chocolate", "3,80 €"],
      ["Double crème", "Double café crème", "4,00 €"],
      ["Cappuccino", "Cappuccino", "4,00 €"],
      ["Café viennois (crème fouettée)", "Viennese coffee (whipped cream)", "4,20 €"],
      ["Chocolat viennois (crème fouettée)", "Viennese hot chocolate (whipped cream)", "4,50 €"],
      ["Café gourmand : 1 café, 1 boule de glace, douceurs du jour", "Café gourmand: coffee, 1 scoop of ice cream, sweets of the day", "7,50 €"]
    ]
  },
  {
    titre: { fr: "Thés & infusions", en: "Teas & herbal teas" },
    produits: [
      ["Thé nature", "Plain tea", "2,80 €"],
      ["Thé au lait, citron, Earl Grey, vert, vert menthe, vert jasmin, Breakfast, fruits rouges, Ceylan, Darjeeling, Détox, rooibos vanille", "Tea with milk, lemon, Earl Grey, green, mint green, jasmine green, Breakfast, red berries, Ceylon, Darjeeling, Detox, vanilla rooibos", "3,00 €"],
      ["Thé Anastasia (Earl Grey bio, citron et fleur d’oranger)", "Anastasia tea (organic Earl Grey, lemon and orange blossom)", "3,00 €"],
      ["Thé Prince Vladimir (vanille, pamplemousse, orange, citron vert)", "Prince Vladimir tea (vanilla, grapefruit, orange, lime)", "3,00 €"],
      ["Infusions : tilleul, verveine, verveine-menthe, camomille", "Herbal teas: linden, verbena, verbena-mint, chamomile", "3,00 €"]
    ]
  },
  {
    titre: { fr: "Bières", en: "Beers" },
    produits: [
      ["Bock 15 cl", "Bock 15 cl", "3,00 €"],
      ["Panaché 25 cl", "Shandy 25 cl", "3,20 €"],
      ["Pression 25 cl", "Draught beer 25 cl", "3,50 €"],
      ["Heineken 25 cl", "Heineken 25 cl", "3,80 €"],
      ["Bière sans alcool 33 cl", "Alcohol-free beer 33 cl", "3,80 €"],
      ["Pression sirop 25 cl", "Draught beer with syrup 25 cl", "4,00 €"],
      ["Monaco 25 cl", "Monaco 25 cl", "4,00 €"],
      ["Pinte 50 cl", "Pint 50 cl", "6,80 €"],
      ["Pression 1 L", "Draught beer 1 L", "12,00 €"]
    ]
  },
  {
    titre: { fr: "Vins & apéritifs", en: "Wines & aperitifs" },
    note: {
      fr: "Rosé Côtes de Provence AOP · Blanc Chardonnay, Vin de Pays d’Oc IGP · Rouge Côtes du Rhône AOP",
      en: "Rosé Côtes de Provence AOP · White Chardonnay, Pays d’Oc IGP · Red Côtes du Rhône AOP"
    },
    produits: [
      ["Verre 15 cl", "Glass 15 cl", "4,00 €"],
      ["Verre de prosecco 15 cl", "Glass of prosecco 15 cl", "4,50 €"],
      ["Pichet 25 cl", "Carafe 25 cl", "6,80 €"],
      ["Pichet 50 cl", "Carafe 50 cl", "10,90 €"],
      ["Bouteille 75 cl", "Bottle 75 cl", "18,90 €"],
      ["Martini rouge ou blanc 6 cl", "Martini red or white 6 cl", "4,50 €"],
      ["Kir 12 cl", "Kir 12 cl", "4,50 €"],
      ["Suze 6 cl", "Suze 6 cl", "4,50 €"],
      ["Aperol Spritz", "Aperol Spritz", "9,50 €"]
    ]
  },
  {
    titre: { fr: "Jus, sodas & sirops", en: "Juices, sodas & syrups" },
    produits: [
      ["Sirop à l’eau 25 cl : menthe, fraise, grenadine, orgeat, anis, cassis, citron, pêche, violette", "Syrup with water 25 cl: mint, strawberry, grenadine, orgeat, anise, blackcurrant, lemon, peach, violet", "2,50 €"],
      ["Diabolo", "Diabolo (syrup with lemonade)", "3,20 €"],
      ["Soda 33 cl : Coca-Cola, Coca-Cola Zéro, Orangina, Ice Tea, Fanta, Schweppes, Sprite, Liptonic, Oasis", "Soda 33 cl: Coca-Cola, Coke Zero, Orangina, Ice Tea, Fanta, Schweppes, Sprite, Liptonic, Oasis", "2,50 €"],
      ["Red Bull 25 cl", "Red Bull 25 cl", "3,20 €"],
      ["Pulco citronnade 50 cl", "Pulco lemonade 50 cl", "3,50 €"],
      ["Jus de fruits Granini 25 cl : orange, abricot, pamplemousse, multifruit, mangue, banane, pomme, ananas, tomate, ACE, fraise", "Granini juice 25 cl: orange, apricot, grapefruit, multifruit, mango, banana, apple, pineapple, tomato, ACE, strawberry", "3,50 €"],
      ["Orange ou citron pressé", "Fresh orange or lemon juice", "5,00 €"]
    ]
  },
  {
    titre: { fr: "Eaux minérales", en: "Mineral water" },
    produits: [
      ["Vittel 25 cl", "Vittel 25 cl", "2,40 €"],
      ["Vittel 50 cl", "Vittel 50 cl", "3,20 €"],
      ["Perrier 33 cl", "Perrier 33 cl", "3,80 €"],
      ["San Pellegrino 50 cl", "San Pellegrino 50 cl", "3,80 €"],
      ["Vittel 1 L", "Vittel 1 L", "3,90 €"],
      ["Perrier tranche 33 cl", "Perrier with a slice 33 cl", "4,30 €"],
      ["San Pellegrino 1 L", "San Pellegrino 1 L", "4,80 €"]
    ]
  }
];
