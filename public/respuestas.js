// Ver qué respondió cada persona (solo con la clave de admin).
const $ = id => document.getElementById(id);
let clave = "";
try { clave = sessionStorage.getItem("nakamas_admin") || ""; } catch (e) { /* nada */ }
let datos = [];
let vista = "jugador";

async function pedir() {
  const r = await fetch("/api/admin/respuestas", { headers: { "x-admin-key": clave } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || "Error del servidor."); e.status = r.status; throw e; }
  return j.respuestas;
}

function el(tag, clase, texto) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto !== undefined) n.textContent = texto;
  return n;
}
const hora = t => new Date(t).toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const clip = v => v ? v.split("/").pop() : "";

function opcionesSelect(sel, titulo, valores) {
  const actual = sel.value;
  sel.innerHTML = "";
  sel.append(new Option(titulo, ""));
  valores.forEach(v => sel.append(new Option(v, v)));
  if (valores.includes(actual)) sel.value = actual;
}

function filtrados() {
  const j = $("selJugador").value, i = $("selIsla").value, b = $("buscar").value.trim().toLowerCase();
  return datos.filter(d => (!j || d.nombre === j) && (!i || d.isla === i) &&
    (!b || (d.pregunta + " " + clip(d.video)).toLowerCase().includes(b)));
}

function dibujar() {
  const cont = $("lista"); cont.innerHTML = "";
  const filas = filtrados();
  $("msg").textContent = `${filas.length} respuestas`;
  if (vista === "jugador") {
    filas.forEach(d => {
      const f = el("div", "resp");
      const p = el("div", "p", d.pregunta);
      if (d.video) p.append(el("span", "v", "  · " + clip(d.video)));
      f.append(p);
      f.append(el("div", "quien", `${d.nombre} · ${d.isla} · ${hora(d.fecha)}`));
      const r = el("div", d.acierto ? "ok" : "mal", (d.acierto ? "✓ " : "✗ ") + d.elegida);
      f.append(r);
      if (!d.acierto) f.append(el("div", "quien", "Correcta: " + d.correcta));
      cont.append(f);
    });
  } else {
    // por pregunta: cuántas personas eligieron cada opción
    const grupos = new Map();
    filas.forEach(d => {
      const k = d.isla + "|" + d.pregunta + "|" + (d.video || "");
      if (!grupos.has(k)) grupos.set(k, { d, total: 0, cuenta: new Map() });
      const g = grupos.get(k); g.total++;
      g.cuenta.set(d.elegida, (g.cuenta.get(d.elegida) || 0) + 1);
    });
    [...grupos.values()].sort((a, b) => b.total - a.total).forEach(g => {
      const f = el("div", "resp");
      const p = el("div", "p", g.d.pregunta);
      if (g.d.video) p.append(el("span", "v", "  · " + clip(g.d.video)));
      f.append(p);
      f.append(el("div", "quien", `${g.d.isla} · ${g.total} respuestas`));
      [...g.cuenta.entries()].sort((a, b) => b[1] - a[1]).forEach(([txt, n]) => {
        const b = el("div", "barra" + (txt === g.d.correcta ? " bien" : ""));
        b.append(el("span", "", (txt === g.d.correcta ? "✓ " : "") + txt), el("span", "", `${n} (${Math.round(100 * n / g.total)}%)`));
        const fondo = el("div", "fondo"); const i = document.createElement("i"); i.style.width = (100 * n / g.total) + "%"; fondo.append(i);
        b.append(fondo); f.append(b);
      });
      cont.append(f);
    });
  }
}

function pestana(v) {
  vista = v;
  $("tabJugador").classList.toggle("off", v !== "jugador");
  $("tabPregunta").classList.toggle("off", v !== "pregunta");
  $("selJugador").style.display = v === "jugador" ? "" : "none";
  dibujar();
}

async function cargar() {
  datos = await pedir();
  opcionesSelect($("selJugador"), "Todos los jugadores", [...new Set(datos.map(d => d.nombre))].sort((a, b) => a.localeCompare(b)));
  opcionesSelect($("selIsla"), "Todas las islas", [...new Set(datos.map(d => d.isla))]);
  $("login").classList.add("hidden");
  $("panel").classList.remove("hidden");
  dibujar();
}

$("loginForm").onsubmit = async e => {
  e.preventDefault();
  clave = $("claveInput").value;
  try { await cargar(); try { sessionStorage.setItem("nakamas_admin", clave); } catch (x) { /* nada */ } }
  catch (err) { $("loginMsg").textContent = err.status === 403 ? "Clave incorrecta." : err.message; }
};
["selJugador", "selIsla"].forEach(i => $(i).onchange = dibujar);
$("buscar").oninput = dibujar;
$("tabJugador").onclick = () => pestana("jugador");
$("tabPregunta").onclick = () => pestana("pregunta");
if (clave) cargar().catch(() => { try { sessionStorage.removeItem("nakamas_admin"); } catch (e) { /* nada */ } });
