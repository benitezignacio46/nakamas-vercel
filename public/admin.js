// Panel de administración de Nakamas (se usa en /admin.html).
const $ = id => document.getElementById(id);
let clave = "";
try { clave = sessionStorage.getItem("nakamas_admin") || ""; } catch (e) { /* nada */ }

async function api(ruta, metodo = "GET") {
  let resp;
  try {
    resp = await fetch("/api/admin" + ruta, { method: metodo, headers: { "x-admin-key": clave } });
  } catch (e) {
    throw new Error("No se pudo conectar con el servidor.");
  }
  let datos = {};
  try { datos = await resp.json(); } catch (e) { /* sin cuerpo */ }
  if (!resp.ok) {
    const err = new Error(datos.error || "Error del servidor.");
    err.status = resp.status;
    throw err;
  }
  return datos;
}

async function cargar() {
  const { jugadores } = await api("/jugadores");
  const cont = $("lista");
  cont.innerHTML = "";
  if (jugadores.length === 0) {
    const p = document.createElement("p");
    p.className = "rank-vacio";
    p.textContent = "No hay jugadores. La trivia está en cero.";
    cont.append(p);
    return;
  }
  jugadores.forEach(j => {
    const fila = document.createElement("div");
    fila.className = "rank-fila admin-fila";

    const nom = document.createElement("div");
    const n = document.createElement("div");
    n.className = "rank-nom";
    n.textContent = j.nombre;
    const det = document.createElement("div");
    det.className = "rank-det";
    const rol = j.ganoRol ? "🏅 ganó el rol" : "sin rol";
    det.textContent = `${j.porcentaje}% total · ${j.puntos} ${j.puntos === 1 ? "acierto" : "aciertos"} · ${rol}`;
    nom.append(n, det);

    const del = document.createElement("button");
    del.className = "secundario chico";
    del.textContent = "Borrar";
    del.onclick = async () => {
      if (!confirm(`¿Borrar a "${j.nombre}" y todos sus puntajes?`)) return;
      try { await api("/jugador/" + encodeURIComponent(j.nombre), "DELETE"); await cargar(); }
      catch (err) { $("panelMsg").textContent = err.message; }
    };

    fila.append(nom, del);
    cont.append(fila);
  });
}

async function entrar() {
  $("loginMsg").textContent = "";
  try {
    await cargar();
    try { sessionStorage.setItem("nakamas_admin", clave); } catch (e) { /* nada */ }
    $("login").classList.add("hidden");
    $("panel").classList.remove("hidden");
  } catch (err) {
    $("loginMsg").textContent = err.message;
    $("panel").classList.add("hidden");
    $("login").classList.remove("hidden");
  }
}

$("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  clave = $("claveInput").value;
  entrar();
});

$("reiniciarBtn").onclick = async () => {
  if (!confirm("¿Seguro que querés reiniciar TODO? Se borran jugadores, puntajes e intentos.")) return;
  $("panelMsg").textContent = "";
  try {
    await api("/reiniciar", "POST");
    $("panelMsg").textContent = "✅ Listo: la trivia quedó en cero.";
    await cargar();
  } catch (err) {
    $("panelMsg").textContent = err.message;
  }
};

if (clave) entrar();
