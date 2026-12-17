// Serve the pages and save their data in one local SQLite file.
const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const folder = __dirname;
const databasePath = path.resolve(
  folder,
  process.env.DB_FILE || "restaurant.sqlite",
);
const database = new DatabaseSync(databasePath);
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || "127.0.0.1";

// Create the tables and example data the first time the app starts.
database.exec(fs.readFileSync(path.join(folder, "database.sql"), "utf8"));

function reply(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(data === undefined ? "" : JSON.stringify(data));
}

function fail(message, status) {
  return Object.assign(new Error(message), { status });
}

async function readJson(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;
    if (size > 2 * 1024 * 1024) throw fail("Requête trop volumineuse.", 413);
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw fail("Le JSON envoyé est invalide.", 400);
  }
}

function readState() {
  const row = database
    .prepare("SELECT state FROM app_state WHERE id = 1")
    .get();
  return row ? JSON.parse(row.state) : null;
}

// All restaurant pages save their changes through this function.
function saveState(state) {
  database
    .prepare(
      "UPDATE app_state SET state = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
    )
    .run(JSON.stringify(state));
}

function registerClient(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw fail("Les informations du compte sont invalides.", 400);
  }

  const prenom = typeof input.prenom === "string" ? input.prenom.trim() : "";
  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const email =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const telephone =
    typeof input.telephone === "string" ? input.telephone.trim() : "";
  const password = input.password;

  if (
    !prenom ||
    prenom.length > 100 ||
    !nom ||
    nom.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    telephone.length > 30 ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 1024
  ) {
    throw fail("Les informations du compte sont invalides.", 400);
  }

  database.exec("BEGIN IMMEDIATE");
  try {
    const state = readState();
    if (!state)
      throw fail(
        "La base SQLite ne contient pas les données du restaurant.",
        503,
      );
    const reserved = [
      "client@hib.ma",
      "gerant@hib.ma",
      "directeur@hib.ma",
      ...(state.gerants || []).map((manager) => manager.email.toLowerCase()),
    ];

    if (
      reserved.includes(email) ||
      database
        .prepare("SELECT 1 FROM client_accounts WHERE email = ?")
        .get(email)
    ) {
      throw fail("Cette adresse e-mail est déjà utilisée.", 409);
    }

    const lastClientId = Math.max(
      0,
      ...state.cli.map((client) => Number(client.id)),
      database
        .prepare("SELECT COALESCE(MAX(id), 0) AS id FROM client_accounts")
        .get().id,
    );
    const id = lastClientId + 1;
    const client = { id, prenom, nom };
    const salt = crypto.randomBytes(16);
    const hash = crypto
      .pbkdf2Sync(password, salt, 150000, 32, "sha256")
      .toString("hex");

    database
      .prepare("INSERT INTO client_accounts VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(id, email, prenom, nom, telephone, salt.toString("hex"), hash);
    state.cli.push(client);
    saveState(state);
    database.exec("COMMIT");
    return client;
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

function loginClient(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw fail("E-mail ou mot de passe incorrect.", 400);
  }

  const email =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  if (!email || typeof input.password !== "string") {
    throw fail("E-mail ou mot de passe incorrect.", 400);
  }

  const client = database
    .prepare(
      "SELECT id, prenom, nom, salt, password_hash FROM client_accounts WHERE email = ?",
    )
    .get(email);
  if (!client) throw fail("E-mail ou mot de passe incorrect.", 401);

  const expected = Buffer.from(client.password_hash, "hex");
  const actual = crypto.pbkdf2Sync(
    input.password,
    Buffer.from(client.salt, "hex"),
    150000,
    32,
    "sha256",
  );
  if (
    expected.length !== actual.length ||
    !crypto.timingSafeEqual(expected, actual)
  ) {
    throw fail("E-mail ou mot de passe incorrect.", 401);
  }
  return { id: client.id, prenom: client.prenom, nom: client.nom };
}

const publicPages = new Set([
  "/",
  "/index.html",
  "/client.html",
  "/gerant.html",
  "/direction.html",
  "/styles.css",
  "/hib-logo.svg",
  "/sushi-preparation.svg",
  "/sushi-preparation-landscape.mp4",
]);
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
};

async function handle(request, response) {
  try {
    const url = new URL(request.url, `http://${host}`);

    if (url.pathname === "/api/state" && request.method === "GET") {
      return reply(response, 200, readState());
    }
    if (url.pathname === "/api/state" && request.method === "PUT") {
      const state = await readJson(request);
      if (!state || typeof state !== "object" || Array.isArray(state)) {
        throw fail("Le contenu doit être un objet JSON.", 400);
      }
      saveState(state);
      return reply(response, 204);
    }
    if (url.pathname === "/api/register" && request.method === "POST") {
      return reply(response, 201, {
        client: registerClient(await readJson(request)),
      });
    }
    if (url.pathname === "/api/login" && request.method === "POST") {
      return reply(response, 200, {
        client: loginClient(await readJson(request)),
      });
    }
    if (url.pathname.startsWith("/api/")) {
      throw fail("Route introuvable.", 404);
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      throw fail("Méthode non autorisée.", 405);
    }

    const script = /^\/scripts\/[a-z0-9-]+\.js$/i.test(url.pathname);
    if (!publicPages.has(url.pathname) && !script) {
      throw fail("Fichier introuvable.", 404);
    }

    const filename =
      url.pathname === "/"
        ? path.join(folder, "index.html")
        : path.join(folder, url.pathname.slice(1));
    const content = fs.readFileSync(filename);
    response.writeHead(200, {
      "Content-Type":
        mimeTypes[path.extname(filename)] || "application/octet-stream",
    });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch (error) {
    console.error(error);
    reply(response, error.status || 500, {
      error: error.status ? error.message : "Erreur interne du serveur.",
    });
  }
}

const server = http.createServer(handle);
server.listen(port, host, () => {
  console.log(`HIB : http://${host}:${port}`);
  console.log(`Base SQLite : ${databasePath}`);
});

// Close the database cleanly when the teacher stops the server.
function stopServer() {
  server.close(() => {
    database.close();
    process.exit(0);
  });
}
process.on("SIGINT", stopServer);
process.on("SIGTERM", stopServer);
