-- Base SQLite utilisée par l’application web.
-- L’état complet est gardé en JSON pour rester simple à charger et sauvegarder.
-- Exemples inclus : plats: 12, cats: 4, menus: 2, ing: 8, tables: 8, cli: 10, emp: 6, four: 3, appro: 8, packs: 2, inc: 6, liv: 0, res: 17, avis: 3, cmd: 53, fac: 52, gerants: 0, stockRequests: 5.

CREATE TABLE IF NOT EXISTS app_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  state TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS client_accounts (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  prenom TEXT NOT NULL,
  nom TEXT NOT NULL,
  telephone TEXT NOT NULL DEFAULT '',
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL
);

-- Ne remplace pas les données d’un fichier SQLite déjà utilisé.
INSERT OR IGNORE INTO app_state (id, state, updated_at)
VALUES (1, '{
  "plats": [
    {
      "id": 1,
      "nom": "Velouté de homard",
      "desc": "Bisque onctueuse, crème d’aneth",
      "prix": 95,
      "cat": 1,
      "dispo": true
    },
    {
      "id": 2,
      "nom": "Foie gras mi-cuit",
      "desc": "Chutney de figues, brioche toastée",
      "prix": 120,
      "cat": 1,
      "dispo": true
    },
    {
      "id": 3,
      "nom": "Carpaccio de Saint-Jacques",
      "desc": "Agrumes, huile de noisette",
      "prix": 110,
      "cat": 1,
      "dispo": true
    },
    {
      "id": 4,
      "nom": "Filet de bœuf Rossini",
      "desc": "Jus truffé, pommes fondantes",
      "prix": 260,
      "cat": 2,
      "dispo": true
    },
    {
      "id": 5,
      "nom": "Turbot rôti",
      "desc": "Beurre blanc, légumes de saison",
      "prix": 230,
      "cat": 2,
      "dispo": true
    },
    {
      "id": 6,
      "nom": "Tajine d’agneau aux pruneaux",
      "desc": "Amandes grillées, miel de montagne",
      "prix": 190,
      "cat": 2,
      "dispo": true
    },
    {
      "id": 7,
      "nom": "Risotto aux cèpes",
      "desc": "Parmesan affiné 24 mois",
      "prix": 150,
      "cat": 2,
      "dispo": true
    },
    {
      "id": 8,
      "nom": "Soufflé au Grand Marnier",
      "desc": "Crème anglaise vanillée",
      "prix": 85,
      "cat": 3,
      "dispo": true
    },
    {
      "id": 9,
      "nom": "Sphère chocolat grand cru",
      "desc": "Cœur coulant, éclats de noisette",
      "prix": 90,
      "cat": 3,
      "dispo": true
    },
    {
      "id": 10,
      "nom": "Thé à la menthe royal",
      "desc": "Service traditionnel",
      "prix": 35,
      "cat": 4,
      "dispo": true
    },
    {
      "id": 11,
      "nom": "Champagne, la coupe",
      "desc": "Grande réserve de la maison",
      "prix": 140,
      "cat": 4,
      "dispo": true
    },
    {
      "id": 12,
      "nom": "Eau minérale 75 cl",
      "desc": "Plate ou pétillante",
      "prix": 40,
      "cat": 4,
      "dispo": true
    }
  ],
  "cats": [
    [
      1,
      "Entrées"
    ],
    [
      2,
      "Plats"
    ],
    [
      3,
      "Desserts"
    ],
    [
      4,
      "Boissons"
    ]
  ],
  "menus": [
    {
      "id": 1,
      "nom": "Menu Dégustation",
      "desc": "Saint-Jacques, turbot rôti, sphère chocolat",
      "prix": 520,
      "plats": [
        3,
        5,
        9
      ],
      "d1": "2026-11-02",
      "d2": "2027-03-02"
    },
    {
      "id": 2,
      "nom": "Menu Affaires",
      "desc": "Velouté, risotto aux cèpes, soufflé",
      "prix": 320,
      "plats": [
        1,
        7,
        8
      ],
      "d1": "2026-11-02",
      "d2": "2027-03-02"
    }
  ],
  "rec": {
    "1": [
      [
        1,
        0.3
      ]
    ],
    "2": [
      [
        2,
        0.15
      ]
    ],
    "4": [
      [
        3,
        0.25
      ],
      [
        2,
        0.05
      ]
    ],
    "5": [
      [
        4,
        0.3
      ]
    ],
    "6": [
      [
        5,
        0.3
      ]
    ],
    "7": [
      [
        6,
        0.1
      ]
    ],
    "9": [
      [
        7,
        0.1
      ]
    ],
    "11": [
      [
        8,
        0.1
      ]
    ]
  },
  "ing": [
    {
      "id": 1,
      "nom": "Homard",
      "unite": "kg",
      "stock": 17,
      "seuil": 5,
      "per": "2026-12-11"
    },
    {
      "id": 2,
      "nom": "Foie gras",
      "unite": "kg",
      "stock": 4,
      "seuil": 2,
      "per": "2026-12-22"
    },
    {
      "id": 3,
      "nom": "Bœuf (filet)",
      "unite": "kg",
      "stock": 15,
      "seuil": 6,
      "per": "2026-12-08"
    },
    {
      "id": 4,
      "nom": "Turbot",
      "unite": "kg",
      "stock": 13,
      "seuil": 4,
      "per": "2026-12-04"
    },
    {
      "id": 5,
      "nom": "Agneau",
      "unite": "kg",
      "stock": 21,
      "seuil": 6,
      "per": "2026-12-07"
    },
    {
      "id": 6,
      "nom": "Cèpes",
      "unite": "kg",
      "stock": 6,
      "seuil": 2,
      "per": "2026-12-05"
    },
    {
      "id": 7,
      "nom": "Chocolat grand cru",
      "unite": "kg",
      "stock": 11,
      "seuil": 2,
      "per": "2027-03-02"
    },
    {
      "id": 8,
      "nom": "Champagne",
      "unite": "btl",
      "stock": 24,
      "seuil": 10,
      "per": "2027-12-02"
    }
  ],
  "tables": [
    {
      "id": 1,
      "num": 1,
      "cap": 2,
      "zone": "Salle"
    },
    {
      "id": 2,
      "num": 2,
      "cap": 2,
      "zone": "Salle"
    },
    {
      "id": 3,
      "num": 3,
      "cap": 4,
      "zone": "Salle"
    },
    {
      "id": 4,
      "num": 4,
      "cap": 4,
      "zone": "Terrasse"
    },
    {
      "id": 5,
      "num": 5,
      "cap": 4,
      "zone": "Terrasse"
    },
    {
      "id": 6,
      "num": 6,
      "cap": 6,
      "zone": "Salle"
    },
    {
      "id": 7,
      "num": 7,
      "cap": 6,
      "zone": "Salon privé"
    },
    {
      "id": 8,
      "num": 8,
      "cap": 8,
      "zone": "Salon privé"
    }
  ],
  "cli": [
    {
      "id": 1,
      "nom": "Demo",
      "prenom": "Client 1"
    },
    {
      "id": 2,
      "nom": "Demo",
      "prenom": "Client 2"
    },
    {
      "id": 3,
      "nom": "Demo",
      "prenom": "Client 3"
    },
    {
      "id": 4,
      "prenom": "Client 4",
      "nom": "Demo"
    },
    {
      "id": 5,
      "prenom": "Client 5",
      "nom": "Demo"
    },
    {
      "id": 6,
      "prenom": "Client 6",
      "nom": "Demo"
    },
    {
      "id": 7,
      "prenom": "Client 7",
      "nom": "Demo"
    },
    {
      "id": 8,
      "prenom": "Client 8",
      "nom": "Demo"
    },
    {
      "id": 9,
      "prenom": "Client 9",
      "nom": "Demo"
    },
    {
      "id": 10,
      "prenom": "Client 10",
      "nom": "Demo"
    }
  ],
  "emp": [
    {
      "id": 1,
      "nom": "Demo",
      "prenom": "Employe 1",
      "poste": "Gérant",
      "sal": 18000
    },
    {
      "id": 2,
      "nom": "Demo",
      "prenom": "Employe 2",
      "poste": "Serveur",
      "sal": 6500
    },
    {
      "id": 3,
      "nom": "Demo",
      "prenom": "Employe 3",
      "poste": "Cuisinier",
      "sal": 11000
    },
    {
      "id": 4,
      "nom": "Demo",
      "prenom": "Employe 4",
      "poste": "Caissier",
      "sal": 6000
    },
    {
      "id": 5,
      "nom": "Demo",
      "prenom": "Employe 5",
      "poste": "Directeur",
      "sal": 30000
    },
    {
      "id": 6,
      "nom": "Demo",
      "prenom": "Employe 6",
      "poste": "Serveur",
      "sal": 8000
    }
  ],
  "four": [
    {
      "id": 1,
      "nom": "Océan Frais Casablanca",
      "ingredients": [
        1,
        4
      ]
    },
    {
      "id": 2,
      "nom": "Ferme des Atlas",
      "ingredients": [
        2,
        3,
        5,
        6
      ]
    },
    {
      "id": 3,
      "nom": "Maison Cacao & Cie",
      "ingredients": [
        7
      ]
    }
  ],
  "appro": [
    {
      "id": 1,
      "f": 2,
      "date": "2026-11-29",
      "dl": "2026-12-01",
      "st": "livrée",
      "l": [
        [
          3,
          10,
          180
        ]
      ]
    },
    {
      "id": 2,
      "f": 1,
      "date": "2026-12-02",
      "dl": "",
      "st": "commandée",
      "l": [
        [
          4,
          6,
          210
        ]
      ]
    },
    {
      "id": 3,
      "f": 1,
      "date": "2026-12-15",
      "dl": "2026-12-16",
      "st": "livrée",
      "l": [
        [
          1,
          5,
          95
        ],
        [
          4,
          4,
          165
        ]
      ]
    },
    {
      "id": 4,
      "f": 2,
      "date": "2026-12-13",
      "dl": "",
      "st": "commandée",
      "l": [
        [
          2,
          3,
          210
        ],
        [
          3,
          6,
          185
        ]
      ]
    },
    {
      "id": 5,
      "f": 3,
      "date": "2026-12-11",
      "dl": "2026-12-12",
      "st": "livrée",
      "l": [
        [
          7,
          5,
          75
        ]
      ]
    },
    {
      "id": 6,
      "f": 1,
      "date": "2026-12-09",
      "dl": "",
      "st": "commandée",
      "l": [
        [
          4,
          5,
          170
        ]
      ]
    },
    {
      "id": 7,
      "f": 2,
      "date": "2026-12-07",
      "dl": "2026-12-08",
      "st": "livrée",
      "l": [
        [
          5,
          7,
          130
        ],
        [
          6,
          3,
          240
        ]
      ]
    },
    {
      "id": 8,
      "f": 3,
      "date": "2026-12-05",
      "dl": "",
      "st": "commandée",
      "l": [
        [
          7,
          4,
          78
        ]
      ]
    }
  ],
  "packs": [
    {
      "id": 1,
      "nom": "Pack Découverte (2 pers.)",
      "prix": 420
    },
    {
      "id": 2,
      "nom": "Pack Prestige (4 pers.)",
      "prix": 980
    }
  ],
  "inc": [
    [
      3,
      1,
      1
    ],
    [
      5,
      1,
      2
    ],
    [
      9,
      1,
      2
    ],
    [
      2,
      2,
      2
    ],
    [
      4,
      2,
      2
    ],
    [
      9,
      2,
      4
    ]
  ],
  "liv": [],
  "res": [
    {
      "id": 1,
      "cli": 2,
      "tab": 3,
      "date": "2026-12-02",
      "h": "20:00",
      "n": 4,
      "st": "confirmée"
    },
    {
      "id": 2,
      "cli": 3,
      "tab": 1,
      "date": "2026-12-02",
      "h": "21:00",
      "n": 2,
      "st": "confirmée"
    },
    {
      "id": 3,
      "cli": 1,
      "tab": 1,
      "date": "2026-12-04",
      "h": "13:30",
      "n": 2,
      "st": "confirmée"
    },
    {
      "id": 4,
      "cli": 1,
      "tab": 1,
      "date": "2026-12-17",
      "h": "19:00",
      "n": 2,
      "st": "confirmée"
    },
    {
      "id": 5,
      "cli": 2,
      "tab": 2,
      "date": "2026-12-17",
      "h": "20:00",
      "n": 3,
      "st": "en attente"
    },
    {
      "id": 6,
      "cli": 3,
      "tab": 3,
      "date": "2026-12-18",
      "h": "19:00",
      "n": 4,
      "st": "confirmée"
    },
    {
      "id": 7,
      "cli": 4,
      "tab": 4,
      "date": "2026-12-18",
      "h": "20:00",
      "n": 5,
      "st": "en attente"
    },
    {
      "id": 8,
      "cli": 5,
      "tab": 5,
      "date": "2026-12-19",
      "h": "19:00",
      "n": 6,
      "st": "confirmée"
    },
    {
      "id": 9,
      "cli": 6,
      "tab": 6,
      "date": "2026-12-19",
      "h": "20:00",
      "n": 2,
      "st": "en attente"
    },
    {
      "id": 10,
      "cli": 7,
      "tab": 7,
      "date": "2026-12-20",
      "h": "19:00",
      "n": 3,
      "st": "confirmée"
    },
    {
      "id": 11,
      "cli": 8,
      "tab": 8,
      "date": "2026-12-20",
      "h": "20:00",
      "n": 4,
      "st": "en attente"
    },
    {
      "id": 12,
      "cli": 9,
      "tab": 1,
      "date": "2026-12-21",
      "h": "19:00",
      "n": 5,
      "st": "confirmée"
    },
    {
      "id": 13,
      "cli": 10,
      "tab": 2,
      "date": "2026-12-21",
      "h": "20:00",
      "n": 6,
      "st": "en attente"
    },
    {
      "id": 14,
      "cli": 1,
      "tab": 3,
      "date": "2026-12-22",
      "h": "19:00",
      "n": 2,
      "st": "confirmée"
    },
    {
      "id": 15,
      "cli": 2,
      "tab": 4,
      "date": "2026-12-22",
      "h": "20:00",
      "n": 3,
      "st": "en attente"
    },
    {
      "id": 16,
      "cli": 3,
      "tab": 5,
      "date": "2026-12-23",
      "h": "19:00",
      "n": 4,
      "st": "confirmée"
    },
    {
      "id": 17,
      "cli": 4,
      "tab": 6,
      "date": "2026-12-23",
      "h": "20:00",
      "n": 5,
      "st": "en attente"
    }
  ],
  "avis": [
    {
      "id": 1,
      "cli": 2,
      "note": 5,
      "txt": "Un turbot d’exception et un service impeccable."
    },
    {
      "id": 3,
      "cli": 3,
      "note": 4,
      "txt": "Soufflé divin, attente un peu longue."
    },
    {
      "id": 4,
      "cli": 1,
      "cmd": 10,
      "note": 4,
      "txt": "j''ai aime un music "
    }
  ],
  "cmd": [
    {
      "id": 1,
      "tab": 1,
      "cli": 1,
      "srv": 2,
      "date": "2026-12-02",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ],
        [
          "p2",
          2
        ]
      ]
    },
    {
      "id": 2,
      "tab": 2,
      "cli": 2,
      "srv": 2,
      "date": "2026-12-01",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p10",
          1
        ],
        [
          "p9",
          2
        ]
      ]
    },
    {
      "id": 3,
      "tab": 3,
      "cli": 3,
      "srv": 2,
      "date": "2026-11-30",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p3",
          1
        ],
        [
          "p4",
          2
        ]
      ]
    },
    {
      "id": 4,
      "tab": 4,
      "cli": 1,
      "srv": 2,
      "date": "2026-11-29",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p8",
          1
        ],
        [
          "p11",
          2
        ]
      ]
    },
    {
      "id": 5,
      "tab": 5,
      "cli": 2,
      "srv": 2,
      "date": "2026-11-28",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p1",
          1
        ],
        [
          "p6",
          2
        ]
      ]
    },
    {
      "id": 6,
      "tab": 6,
      "cli": 3,
      "srv": 2,
      "date": "2026-11-27",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p6",
          1
        ],
        [
          "p1",
          2
        ]
      ]
    },
    {
      "id": 7,
      "tab": 7,
      "cli": 1,
      "srv": 2,
      "date": "2026-11-26",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p11",
          1
        ],
        [
          "p8",
          2
        ]
      ]
    },
    {
      "id": 8,
      "tab": 8,
      "cli": 2,
      "srv": 2,
      "date": "2026-12-02",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p4",
          1
        ],
        [
          "p3",
          2
        ]
      ]
    },
    {
      "id": 9,
      "tab": 1,
      "cli": 3,
      "srv": 2,
      "date": "2026-12-01",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p9",
          1
        ],
        [
          "p10",
          2
        ]
      ]
    },
    {
      "id": 10,
      "tab": 2,
      "cli": 1,
      "srv": 2,
      "date": "2026-11-30",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p2",
          1
        ],
        [
          "p5",
          2
        ]
      ]
    },
    {
      "id": 11,
      "cli": 1,
      "srv": 2,
      "date": "2026-12-02",
      "st": "attente",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p3",
          1
        ],
        [
          "p8",
          1
        ],
        [
          "k1",
          1
        ]
      ],
      "tab": 1
    },
    {
      "id": 12,
      "tab": 1,
      "cli": 1,
      "srv": 2,
      "date": "2026-12-17",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ],
        [
          "p10",
          1
        ]
      ]
    },
    {
      "id": 13,
      "tab": 2,
      "cli": 2,
      "srv": 3,
      "date": "2026-12-17",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ]
      ]
    },
    {
      "id": 14,
      "tab": 3,
      "cli": 3,
      "srv": 4,
      "date": "2026-12-16",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ]
      ]
    },
    {
      "id": 15,
      "tab": 4,
      "cli": 4,
      "srv": 5,
      "date": "2026-12-16",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ],
        [
          "p10",
          1
        ]
      ]
    },
    {
      "id": 16,
      "tab": 5,
      "cli": 5,
      "srv": 2,
      "date": "2026-12-15",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 17,
      "tab": 6,
      "cli": 6,
      "srv": 3,
      "date": "2026-12-15",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ]
      ]
    },
    {
      "id": 18,
      "tab": 7,
      "cli": 7,
      "srv": 4,
      "date": "2026-12-14",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ],
        [
          "p6",
          1
        ]
      ]
    },
    {
      "id": 19,
      "tab": 8,
      "cli": 8,
      "srv": 5,
      "date": "2026-12-14",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 20,
      "tab": 1,
      "cli": 9,
      "srv": 2,
      "date": "2026-12-13",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 21,
      "tab": 2,
      "cli": 10,
      "srv": 3,
      "date": "2026-12-13",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ],
        [
          "p2",
          1
        ]
      ]
    },
    {
      "id": 22,
      "tab": 3,
      "cli": 1,
      "srv": 4,
      "date": "2026-12-12",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ]
      ]
    },
    {
      "id": 23,
      "tab": 4,
      "cli": 2,
      "srv": 5,
      "date": "2026-12-12",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 24,
      "tab": 5,
      "cli": 3,
      "srv": 2,
      "date": "2026-12-11",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ],
        [
          "p10",
          1
        ]
      ]
    },
    {
      "id": 25,
      "tab": 6,
      "cli": 4,
      "srv": 3,
      "date": "2026-12-11",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ]
      ]
    },
    {
      "id": 26,
      "tab": 7,
      "cli": 5,
      "srv": 4,
      "date": "2026-12-10",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ]
      ]
    },
    {
      "id": 27,
      "tab": 8,
      "cli": 6,
      "srv": 5,
      "date": "2026-12-10",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ],
        [
          "p10",
          1
        ]
      ]
    },
    {
      "id": 28,
      "tab": 1,
      "cli": 7,
      "srv": 2,
      "date": "2026-12-09",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 29,
      "tab": 2,
      "cli": 8,
      "srv": 3,
      "date": "2026-12-09",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ]
      ]
    },
    {
      "id": 30,
      "tab": 3,
      "cli": 9,
      "srv": 4,
      "date": "2026-12-08",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ],
        [
          "p6",
          1
        ]
      ]
    },
    {
      "id": 31,
      "tab": 4,
      "cli": 10,
      "srv": 5,
      "date": "2026-12-08",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 32,
      "tab": 5,
      "cli": 1,
      "srv": 2,
      "date": "2026-12-07",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 33,
      "tab": 6,
      "cli": 2,
      "srv": 3,
      "date": "2026-12-07",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ],
        [
          "p2",
          1
        ]
      ]
    },
    {
      "id": 34,
      "tab": 7,
      "cli": 3,
      "srv": 4,
      "date": "2026-12-06",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ]
      ]
    },
    {
      "id": 35,
      "tab": 8,
      "cli": 4,
      "srv": 5,
      "date": "2026-12-06",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 36,
      "tab": 1,
      "cli": 5,
      "srv": 2,
      "date": "2026-12-05",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ],
        [
          "p10",
          1
        ]
      ]
    },
    {
      "id": 37,
      "tab": 2,
      "cli": 6,
      "srv": 3,
      "date": "2026-12-05",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ]
      ]
    },
    {
      "id": 38,
      "tab": 3,
      "cli": 7,
      "srv": 4,
      "date": "2026-12-04",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ]
      ]
    },
    {
      "id": 39,
      "tab": 4,
      "cli": 8,
      "srv": 5,
      "date": "2026-12-04",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ],
        [
          "p10",
          1
        ]
      ]
    },
    {
      "id": 40,
      "tab": 5,
      "cli": 9,
      "srv": 2,
      "date": "2026-12-03",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 41,
      "tab": 6,
      "cli": 10,
      "srv": 3,
      "date": "2026-12-03",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ]
      ]
    },
    {
      "id": 42,
      "tab": 7,
      "cli": 1,
      "srv": 4,
      "date": "2026-12-02",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ],
        [
          "p6",
          1
        ]
      ]
    },
    {
      "id": 43,
      "tab": 8,
      "cli": 2,
      "srv": 5,
      "date": "2026-12-02",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 44,
      "tab": 1,
      "cli": 3,
      "srv": 2,
      "date": "2026-12-01",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 45,
      "tab": 2,
      "cli": 4,
      "srv": 3,
      "date": "2026-12-01",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ],
        [
          "p2",
          1
        ]
      ]
    },
    {
      "id": 46,
      "tab": 3,
      "cli": 5,
      "srv": 4,
      "date": "2026-11-30",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ]
      ]
    },
    {
      "id": 47,
      "tab": 4,
      "cli": 6,
      "srv": 5,
      "date": "2026-11-30",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 48,
      "tab": 5,
      "cli": 7,
      "srv": 2,
      "date": "2026-11-29",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ],
        [
          "p10",
          1
        ]
      ]
    },
    {
      "id": 49,
      "tab": 6,
      "cli": 8,
      "srv": 3,
      "date": "2026-11-29",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ]
      ]
    },
    {
      "id": 50,
      "tab": 7,
      "cli": 9,
      "srv": 4,
      "date": "2026-11-28",
      "st": "payee",
      "l": [
        [
          "p7",
          1
        ],
        [
          "p1",
          1
        ]
      ]
    },
    {
      "id": 51,
      "tab": 8,
      "cli": 10,
      "srv": 5,
      "date": "2026-11-28",
      "st": "payee",
      "l": [
        [
          "p10",
          2
        ],
        [
          "p5",
          1
        ],
        [
          "p10",
          1
        ]
      ]
    },
    {
      "id": 52,
      "tab": 1,
      "cli": 1,
      "srv": 2,
      "date": "2026-11-27",
      "st": "payee",
      "l": [
        [
          "p1",
          1
        ],
        [
          "p5",
          1
        ]
      ]
    },
    {
      "id": 53,
      "tab": 2,
      "cli": 2,
      "srv": 3,
      "date": "2026-11-27",
      "st": "payee",
      "l": [
        [
          "p4",
          2
        ],
        [
          "p9",
          1
        ]
      ]
    }
  ],
  "fac": [
    {
      "id": 1,
      "cmd": 1,
      "date": "2026-12-02",
      "ht": 565,
      "ttc": 621.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 2,
      "cmd": 2,
      "date": "2026-12-01",
      "ht": 735,
      "ttc": 808.5000000000001,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 3,
      "cmd": 3,
      "date": "2026-11-30",
      "ht": 780,
      "ttc": 858.0000000000001,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 4,
      "cmd": 4,
      "date": "2026-11-29",
      "ht": 435,
      "ttc": 478.50000000000006,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 5,
      "cmd": 5,
      "date": "2026-11-28",
      "ht": 570,
      "ttc": 627,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 6,
      "cmd": 6,
      "date": "2026-11-27",
      "ht": 900,
      "ttc": 990.0000000000001,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 7,
      "cmd": 7,
      "date": "2026-11-26",
      "ht": 460,
      "ttc": 506.00000000000006,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 8,
      "cmd": 8,
      "date": "2026-12-02",
      "ht": 550,
      "ttc": 605,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 9,
      "cmd": 9,
      "date": "2026-12-01",
      "ht": 255,
      "ttc": 280.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 10,
      "cmd": 10,
      "date": "2026-11-30",
      "ht": 1100,
      "ttc": 1210,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 11,
      "cmd": 12,
      "date": "2026-12-17",
      "ht": 360,
      "ttc": 396,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 12,
      "cmd": 13,
      "date": "2026-12-17",
      "ht": 610,
      "ttc": 671,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 13,
      "cmd": 14,
      "date": "2026-12-16",
      "ht": 245,
      "ttc": 269.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 14,
      "cmd": 15,
      "date": "2026-12-16",
      "ht": 335,
      "ttc": 368.5,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 15,
      "cmd": 16,
      "date": "2026-12-15",
      "ht": 325,
      "ttc": 357.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 16,
      "cmd": 17,
      "date": "2026-12-15",
      "ht": 610,
      "ttc": 671,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 17,
      "cmd": 18,
      "date": "2026-12-14",
      "ht": 435,
      "ttc": 478.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 18,
      "cmd": 19,
      "date": "2026-12-14",
      "ht": 300,
      "ttc": 330,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 19,
      "cmd": 20,
      "date": "2026-12-13",
      "ht": 325,
      "ttc": 357.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 20,
      "cmd": 21,
      "date": "2026-12-13",
      "ht": 730,
      "ttc": 803,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 21,
      "cmd": 22,
      "date": "2026-12-12",
      "ht": 245,
      "ttc": 269.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 22,
      "cmd": 23,
      "date": "2026-12-12",
      "ht": 300,
      "ttc": 330,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 23,
      "cmd": 24,
      "date": "2026-12-11",
      "ht": 360,
      "ttc": 396,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 24,
      "cmd": 25,
      "date": "2026-12-11",
      "ht": 610,
      "ttc": 671,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 25,
      "cmd": 26,
      "date": "2026-12-10",
      "ht": 245,
      "ttc": 269.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 26,
      "cmd": 27,
      "date": "2026-12-10",
      "ht": 335,
      "ttc": 368.5,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 27,
      "cmd": 28,
      "date": "2026-12-09",
      "ht": 325,
      "ttc": 357.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 28,
      "cmd": 29,
      "date": "2026-12-09",
      "ht": 610,
      "ttc": 671,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 29,
      "cmd": 30,
      "date": "2026-12-08",
      "ht": 435,
      "ttc": 478.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 30,
      "cmd": 31,
      "date": "2026-12-08",
      "ht": 300,
      "ttc": 330,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 31,
      "cmd": 32,
      "date": "2026-12-07",
      "ht": 325,
      "ttc": 357.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 32,
      "cmd": 33,
      "date": "2026-12-07",
      "ht": 730,
      "ttc": 803,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 33,
      "cmd": 34,
      "date": "2026-12-06",
      "ht": 245,
      "ttc": 269.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 34,
      "cmd": 35,
      "date": "2026-12-06",
      "ht": 300,
      "ttc": 330,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 35,
      "cmd": 36,
      "date": "2026-12-05",
      "ht": 360,
      "ttc": 396,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 36,
      "cmd": 37,
      "date": "2026-12-05",
      "ht": 610,
      "ttc": 671,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 37,
      "cmd": 38,
      "date": "2026-12-04",
      "ht": 245,
      "ttc": 269.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 38,
      "cmd": 39,
      "date": "2026-12-04",
      "ht": 335,
      "ttc": 368.5,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 39,
      "cmd": 40,
      "date": "2026-12-03",
      "ht": 325,
      "ttc": 357.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 40,
      "cmd": 41,
      "date": "2026-12-03",
      "ht": 610,
      "ttc": 671,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 41,
      "cmd": 42,
      "date": "2026-12-02",
      "ht": 435,
      "ttc": 478.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 42,
      "cmd": 43,
      "date": "2026-12-02",
      "ht": 300,
      "ttc": 330,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 43,
      "cmd": 44,
      "date": "2026-12-01",
      "ht": 325,
      "ttc": 357.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 44,
      "cmd": 45,
      "date": "2026-12-01",
      "ht": 730,
      "ttc": 803,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 45,
      "cmd": 46,
      "date": "2026-11-30",
      "ht": 245,
      "ttc": 269.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 46,
      "cmd": 47,
      "date": "2026-11-30",
      "ht": 300,
      "ttc": 330,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 47,
      "cmd": 48,
      "date": "2026-11-29",
      "ht": 360,
      "ttc": 396,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 48,
      "cmd": 49,
      "date": "2026-11-29",
      "ht": 610,
      "ttc": 671,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 49,
      "cmd": 50,
      "date": "2026-11-28",
      "ht": 245,
      "ttc": 269.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 50,
      "cmd": 51,
      "date": "2026-11-28",
      "ht": 335,
      "ttc": 368.5,
      "mode": "Carte bancaire",
      "st": "payée"
    },
    {
      "id": 51,
      "cmd": 52,
      "date": "2026-11-27",
      "ht": 325,
      "ttc": 357.5,
      "mode": "Espèces",
      "st": "payée"
    },
    {
      "id": 52,
      "cmd": 53,
      "date": "2026-11-27",
      "ht": 610,
      "ttc": 671,
      "mode": "Carte bancaire",
      "st": "payée"
    }
  ],
  "nid": {
    "c": 54,
    "f": 53,
    "r": 18,
    "a": 5,
    "p": 13,
    "e": 7,
    "ap": 9,
    "l": 1,
    "g": 2,
    "sr": 6
  },
  "gerants": [],
  "stockRequests": [
    {
      "id": 1,
      "ingredientId": 1,
      "quantity": 10,
      "receivedQuantity": 0,
      "date": "2026-12-17",
      "status": "en attente"
    },
    {
      "id": 2,
      "ingredientId": 3,
      "quantity": 12,
      "receivedQuantity": 0,
      "date": "2026-12-17",
      "status": "en attente"
    },
    {
      "id": 3,
      "ingredientId": 4,
      "quantity": 8,
      "receivedQuantity": 0,
      "date": "2026-12-17",
      "status": "en attente"
    },
    {
      "id": 4,
      "ingredientId": 5,
      "quantity": 12,
      "receivedQuantity": 0,
      "date": "2026-12-17",
      "status": "en attente"
    },
    {
      "id": 5,
      "ingredientId": 6,
      "quantity": 4,
      "receivedQuantity": 0,
      "date": "2026-12-17",
      "status": "en attente"
    }
  ]
}', CURRENT_TIMESTAMP);
