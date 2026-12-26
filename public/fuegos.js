// Fuegos artificiales de fondo (Año Nuevo). Solo decoración.
(function () {
  const canvas = document.getElementById("fuegos");
  const ctx = canvas.getContext("2d");
  const reducir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const colores = ["#f2c14e", "#ff6b6b", "#ffffff", "#7ec8ff", "#ff9f43", "#c792ff"];
  let particulas = [];

  function ajustar() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", ajustar);
  ajustar();

  function explotar(x, y, cantidad) {
    const color = colores[Math.floor(Math.random() * colores.length)];
    for (let i = 0; i < (cantidad || 46); i++) {
      const ang = Math.random() * Math.PI * 2;
      const vel = 1 + Math.random() * 3.6;
      particulas.push({
        x, y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        vida: 1,
        color
      });
    }
  }

  function lanzarAleatorio() {
    explotar(
      canvas.width * (0.1 + Math.random() * 0.8),
      canvas.height * (0.08 + Math.random() * 0.35)
    );
  }

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particulas = particulas.filter(p => p.vida > 0);
    for (const p of particulas) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.035;
      p.vx *= 0.99;
      p.vida -= 0.012;
      ctx.globalAlpha = Math.max(p.vida, 0);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  if (!reducir) {
    requestAnimationFrame(frame);
    setInterval(lanzarAleatorio, 1800);
    setTimeout(lanzarAleatorio, 300);
  }

  // Para celebrar cuando alguien gana un tesoro
  window.celebrar = function () {
    if (reducir) return;
    for (let i = 0; i < 6; i++) {
      setTimeout(lanzarAleatorio, i * 220);
    }
  };
})();
