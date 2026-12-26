/*
 * Federico — Lac 1, Tunis — menu data
 *
 * Prices in Tunisian dinars (DT). `price: null` shows "Prix sur demande".
 *
 * `model`: slug of a 3D model in /models (e.g. "filetto-cacio-e-pepe").
 * Leave null until the dish has been scanned; the "Voir sur ma table" AR
 * button only appears when a model exists.
 */
window.MENU = {
  restaurant: {
    name: "Federico",
    subtitle: "Cafe · Ristorante Italiano",
    tagline: "Pasta e basta",
    intro: "Authentic Italian flavors, served with passion and love",
    address: "Immeuble El Majd, 1 Rue du Lac de Constance, Lac 1, Tunis",
    phone: "29 560 518",
    hours: "Tous les jours · 12h – 00h",
    currency: "DT",
    footnote: "Tous nos plats principaux sont accompagnés de purée maison et de légumes sautés."
  },

  sections: [
    {
      id: "specialita",
      it: "Le specialità di Federico",
      fr: "Les signatures du chef",
      featured: true,
      items: [
        { name: "Filetto Cacio e Pepe", price: 72, desc: "Filet de bœuf grillé, raviolis au cacio e pepe et jus de bœuf.", model: null },
        { name: "Gamberi dello Chef", price: 62, desc: "Crevettes royales grillées, nappées d'une sauce crémeuse à la bisque de crustacés.", model: null }
      ]
    },

    {
      id: "antipasti",
      it: "Antipasti",
      fr: "Entrées froides & chaudes",
      groups: [
        {
          title: "Nos salades",
          items: [
            { name: "Salade César", price: 26, desc: "Mélange de salades, roquette, tomates cerises, poulet grillé, croûtons, copeaux de parmesan, sauce César et crème de balsamique." },
            { name: "Salade Exotique", price: 35, desc: "Salades, roquette, tomates cerises, ananas, maïs, concombre, oignons en carpaccio, crevettes sautées à l'ail, saumon fumé, fromage blanc, graines de chia, vinaigrette à la passion." },
            { name: "Salade Marina", price: 35, desc: "Salades, roquette, tomates cerises, concombre, poivrons sautés, oignons en carpaccio, basilic, amandes effilées, calamars tendres et vinaigrette au citron." },
            { name: "Salade Rustica", price: 28, desc: "Salades, roquette, tomates cerises, blanc de poulet fumé, noix croquantes, figues séchées et sauce aux noix." },
            { name: "Burrata Federico", price: 30, desc: "Burrata, roquette, miel, noisettes concassées, figues séchées, pommes caramélisées et crème de balsamique.", tag: "Maison" },
            { name: "Burrata Bresaola", price: 34, desc: "Burrata, roquette, bresaola, copeaux de parmesan, crème de pistache, coulis de fraise et pistaches concassées." }
          ]
        },
        {
          title: "Nos carpaccios",
          items: [
            { name: "Carpaccio de bœuf", price: 30 },
            { name: "Carpaccio de poulpe", price: 32 },
            { name: "Carpaccio de saumon", price: 32 }
          ]
        },
        {
          title: "Antipasti caldi",
          items: [
            { name: "Camembert rôti au four", price: 32, desc: "Miel, romarin et ail confit." },
            { name: "Moules et frites", price: 28 },
            { name: "Seiche et œufs de seiche", price: 44 },
            { name: "Fritto misto", price: 38, desc: "Calamars, seiches, crevettes." },
            { name: "Calamars croustillants ou grillés", price: 33 }
          ]
        }
      ]
    },

    {
      id: "pasta",
      it: "Pasta e Basta",
      fr: "Nos pâtes",
      note: "Pâtes sans gluten disponibles : + 5 DT",
      items: [
        { name: "Pollo Marinato", price: 28, desc: "Poulet mariné, champignons, parmesan." },
        { name: "Tartufo Pollo", price: 32, desc: "Poulet, champignons, crème de truffe, parmesan." },
        { name: "Pesto Croccante", price: 29, desc: "Poulet pané, pesto maison, parmesan." },
        { name: "Festino", price: 32, desc: "Viande hachée, chorizo, tomates fraîches, parmesan." },
        { name: "Gorgomanzo", price: 36, desc: "Émincé de bœuf, champignons, gorgonzola, parmesan." },
        { name: "Lasagne all'Italiana", price: 29 },
        { name: "Tartufo Manzo", price: 37, desc: "Émincé de bœuf, champignons, crème de truffe, parmesan." },
        { name: "Brasato", price: 35, desc: "Viande effilochée cuite à basse température, jus de bœuf, parmesan." },
        { name: "Frutti di Mare", price: 39, desc: "Fruits de mer, tomates fraîches, basilic." },
        { name: "Scampi Verde", price: 35, desc: "Chevrettes poêlées et chevrettes panées, pesto maison, amandes effilées, parmesan." },
        { name: "Crema del Mare", price: 35, desc: "Chevrettes, sauce crème trois poivrons." },
        { name: "Rosso", price: 43, desc: "Crevettes, chevrettes, tomates fraîches, tomates cerises, basilic." },
        { name: "Salmone Fresco", price: 38, desc: "Saumon frais, saumon fumé, aneth, sauce blanche, parmesan." },
        { name: "Mare e Monti", price: 37, desc: "Chevrettes, saumon fumé, champignons, épinards, sauce rosée, parmesan." },
        { name: "Puttanesca di Mare", price: 35, desc: "Calamars, moules, tomates cerises, olives, câpres, piment de Cayenne, persil, aglio olio." },
        { name: "Spaghetti Bottarga", price: 42, desc: "Chevrettes et bottarga, ou calamars et bottarga." },
        { name: "Burrata Pomodoro", price: 34, desc: "Cœur de burrata, tomates cerises, basilic, aglio olio.", model: "penne-burrata", page: "dish-three.html?model=penne-burrata" },
        { name: "Penne pomodoro & burrata", price: null, desc: "Penne, burrata effilochée, tomates cerises rôties, basilic, parmesan, huile d'olive et poivre noir.", model: "penne-pomodoro-burrata", page: "dish-three.html?model=penne-pomodoro-burrata" }
      ]
    },

    {
      id: "fatto-in-casa",
      it: "Fatto in casa",
      fr: "Raviolis & gnocchis faits maison",
      groups: [
        {
          title: "Nos raviolis",
          items: [
            { name: "Ravioli ricotta & épinards", price: 30, desc: "Poulet, parmesan." },
            { name: "Ravioli au saumon", price: 34, desc: "Crème de saumon fumé." },
            { name: "Ravioli quattro formaggi", price: 29 }
          ]
        },
        {
          title: "Nos gnocchis",
          items: [
            { name: "Gnocchi Gorgonochi", price: 34, desc: "Sauce gorgonzola et noix." },
            { name: "Gnocchi Tartufo", price: 37, desc: "Sauce truffe et parmesan." }
          ]
        }
      ]
    },

    {
      id: "risotti",
      it: "Risotti",
      fr: "Nos risottos",
      items: [
        { name: "Risotto Pollo", price: 34, desc: "Poulet, champignons et parmesan." },
        { name: "Risotto Frutti di Mare", price: 42, desc: "Fruits de mer, tomates fraîches et basilic." },
        { name: "Risotto Mare Rosa", price: 40, desc: "Crevettes, bisque de crustacés et sauce rosée." },
        { name: "Risotto Manzo d'Oro", price: 45, desc: "Bœuf braisé cuit à basse température et jus de bœuf." }
      ]
    },

    {
      id: "pizze",
      it: "Pizze",
      fr: "Nos pizzas",
      items: [
        { name: "Margherita", price: 20, desc: "Sauce tomate, mozzarella, basilic, huile d'olive, origan, parmesan." },
        { name: "Tonno", price: 24, desc: "Sauce tomate, mozzarella, thon, basilic, olives." },
        { name: "Siciliana", price: 23, desc: "Sauce tomate, mozzarella, anchois, basilic, olives, câpres." },
        { name: "Vegetariana", price: 23, desc: "Sauce tomate, mozzarella, champignons, roquette, légumes sautés, tomates cerises." },
        { name: "Mexicana", price: 25, desc: "Sauce tomate, mozzarella, viande hachée, poivrons, oignons, basilic." },
        { name: "Diavola", price: 26, desc: "Sauce tomate, mozzarella, chorizo de bœuf, tomates cerises, roquette." },
        { name: "Al Pollo", price: 26, desc: "Sauce tomate, mozzarella, blanc de poulet fumé, champignons." },
        { name: "Tartufo", price: 32, desc: "Crème de truffe, mozzarella, champignons, roquette, parmesan." },
        { name: "Burrata", price: 34, desc: "Sauce tomate, mozzarella, burrata, roquette, parmesan, pesto, tomates cerises." },
        { name: "Cinque Formaggi", price: 30, desc: "Sauce crème, mozzarella, roquefort, chèvre, ricotta, parmesan." },
        { name: "Capra", price: 32, desc: "Sauce crème, mozzarella, chèvre, miel, noix croquantes, roquette." },
        { name: "Salmone", price: 32, desc: "Sauce crème, mozzarella, saumon fumé, roquette, tomates cerises, ricotta, aneth." },
        { name: "Gamberi", price: 34, desc: "Sauce tomate, mozzarella, tomates cerises, basilic, chevrettes, pesto." },
        { name: "Frutti di Mare", price: 37, desc: "Sauce tomate, mozzarella, seiches, crevettes, chevrettes, moules." },
        { name: "Federico", price: 35, desc: "Sauce tomate, mozzarella, bresaola, roquette, tomates cerises, parmesan, crème balsamique.", tag: "Maison" },
        { name: "Camemberto", price: 37, desc: "Sauce crème, mozzarella, camembert, noix croquantes, roquette." },
        { name: "Focaccia", price: 8, desc: "Roquette, tomates cerises, huile d'olive." }
      ]
    },

    {
      id: "secondi",
      it: "Secondi",
      fr: "Mer, volaille & viandes",
      note: "Accompagnés de purée maison et de légumes sautés.",
      groups: [
        {
          title: "Nos saveurs de mer",
          items: [
            { name: "Symphonie de fruits de mer", price: 60 },
            { name: "Pavé de saumon grillé", price: 48 },
            { name: "Pêche du jour", price: 17, unit: "/ 100 g" }
          ]
        },
        {
          title: "Nos suprêmes",
          items: [
            { name: "Poulet à l'ancienne", price: 29 },
            { name: "Poulet à la crème de truffe", price: 33 },
            { name: "Poulet, champignons et parmesan", price: 32 }
          ]
        },
        {
          title: "Nos viandes",
          items: [
            { name: "Filet de bœuf", price: 50, desc: "Sauce au choix : poivre, champignons, roquefort ou truffe." },
            { name: "Piccata", price: 44, desc: "Tranches de veau, sauce citron et câpres." },
            { name: "Veau à la milanaise gratiné aux fromages", price: 48, desc: "Escalope de veau panée, sauce tomate, mozzarella et parmesan." }
          ]
        }
      ]
    },

    {
      id: "dolci",
      it: "Dolci",
      fr: "Nos desserts",
      items: [
        { name: "Fondant au chocolat", price: 12 },
        { name: "Fondant à la pistache", price: 15 },
        { name: "Panna cotta", price: 12, desc: "Coulis de fraise ou caramel." },
        { name: "Panna cotta spéculoos & Nutella", price: 16 },
        { name: "Crème brûlée", price: 14 },
        { name: "Tiramisu classique", price: 15 },
        { name: "Tiramisu Nutella & spéculoos", price: 16 },
        { name: "Pavlova aux fruits rouges", price: null, desc: "Meringue, crème onctueuse, fruits rouges, éclats de fruits secs grillés et crème anglaise.", model: "pavlova-three", page: "dish-three.html" }
      ]
    },

    {
      id: "bevande",
      it: "Bevande",
      fr: "Boissons",
      items: [
        { name: "Eau", price: 5 },
        { name: "Eau gazeuse", price: 5 },
        { name: "Soda", price: 5 },
        { name: "Café", price: 5 },
        { name: "Jus de saison", price: 8 }
      ]
    }
  ]
};
