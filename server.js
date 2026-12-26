// Para probar en tu compu: npm start  ->  http://localhost:3000
// (En Vercel este archivo no se usa: ahí entra api/index.js y la página sale de public/.)
const path = require("path");
const express = require("express");
const CONFIG = require("./config");
const app = require("./app");

app.use(express.static(path.join(__dirname, "public")));
app.listen(CONFIG.puerto, () => console.log(`Nakamas listo en http://localhost:${CONFIG.puerto}`));
