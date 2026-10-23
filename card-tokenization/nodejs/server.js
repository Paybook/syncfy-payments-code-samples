const crypto = require("crypto");
const express = require("express");
const exphbs = require("express-handlebars");
const helmet = require("helmet");
require("dotenv").config();

// Fail fast: sin estas variables la página se renderiza con una clave vacía.
const { KEY, ENV } = process.env;
if (!KEY || !ENV) {
    console.error("Faltan las variables de entorno KEY y/o ENV (consulta .env.example).");
    process.exit(1);
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === "production";

const FT_CDN = ["https://cdn.firstoken.co", "https://cdn-tokenize.syncfy.com"];
const FT_CAPTURES = ["https://captures.firstoken-staging.co", "https://captures.firstoken.co"];
const FT_API = ["https://api.firstoken-staging.co", "https://api.firstoken.co"];
const CDNJS = "https://cdnjs.cloudflare.com";

const app = express();

// Nonce único por petición para los scripts inline de la vista (sustituye a 'unsafe-inline').
app.use((req, res, next) => {
    res.locals.nonce = crypto.randomBytes(16).toString("hex");
    next();
});

// helmet() aplica el conjunto completo de cabeceras (HSTS, nosniff, X-Frame-Options,
// Referrer-Policy, etc.) y debe ir antes de los estáticos para que también los cubra.
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: [
                "'self'",
                (req, res) => `'nonce-${res.locals.nonce}'`,
                ...FT_CDN, ...FT_CAPTURES, CDNJS,
            ],
            styleSrc: ["'self'", CDNJS],
            connectSrc: ["'self'", ...FT_API, ...FT_CDN, ...FT_CAPTURES],
            // Solo los orígenes del SDK pueden incrustarse como iframe (antes: "*").
            frameSrc: ["'self'", ...FT_CDN, ...FT_CAPTURES],
            // Esta página no necesita ser embebida por terceros (anti-clickjacking).
            frameAncestors: ["'none'"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            upgradeInsecureRequests: IS_PRODUCTION ? [] : null,
        },
    },
    crossOriginEmbedderPolicy: false, // los iframes del SDK no envían COEP
}));

app.use(express.static("./app/public", {
    etag: true,
    lastModified: true,
}));

app.set("view engine", ".hbs");
app.set("views", "./app/views");
app.engine(".hbs", exphbs.engine({
    extname: ".hbs",
    defaultLayout: false,
}));

// El navegador pide /favicon.ico automáticamente; el proyecto no tiene uno.
app.get("/favicon.ico", (req, res) => res.status(204).end());

app.get("/sdk", (req, res) => {
    // La página contiene la clave y el resultado de la tokenización: no cachear.
    res.set("Cache-Control", "no-store");
    res.render("sdk", {
        page: "SDK",
        title: "SDK",
        key: KEY,
        env: ENV,
        nonce: res.locals.nonce,
    });
});

app.listen(PORT, () => {
    console.log("Server listening on port", PORT);
});
