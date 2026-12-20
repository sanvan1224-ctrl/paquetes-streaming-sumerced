/* =========================================================
   ANIMACIONES (opcionales y livianas, sin librerias externas)
   - Las tarjetas y titulos entran suave al bajar por la pagina.
   - El contenido NUNCA queda escondido: si algo falla o el
     navegador es viejo, todo se ve normal desde el principio.
   - Fondo animado de la portada (Vanta) solo si no hay foto ni video.
   Quien tenga activado "reducir movimiento" no ve animaciones.
   ========================================================= */
(function () {
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (quieto) return;

  /* ---------- Entradas suaves al bajar ---------- */
  if ("IntersectionObserver" in window) {
    const piezas = ".lp__fila, .motivo, .seccion h2, #catalogo .tarjeta, .arma__opciones > *, .arma__resumen, .pasos li, .preguntas details";
    const alto = window.innerHeight;
    const obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("revela--visto");
        obs.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(piezas).forEach(function (el, i) {
      // Lo que ya se ve al abrir la pagina no se anima (aparece de una).
      if (el.getBoundingClientRect().top < alto) return;
      el.classList.add("revela");
      el.style.transitionDelay = (i % 4) * 60 + "ms";
      obs.observe(el);
    });
    // Seguro: a los 4 segundos de cargar, nada queda escondido aunque
    // el navegador no avise que el elemento aparecio.
    window.addEventListener("load", function () {
      setTimeout(function () {
        document.querySelectorAll(".revela:not(.revela--visto)").forEach(function (el) {
          if (el.getBoundingClientRect().top < window.innerHeight * 1.5) el.classList.add("revela--visto");
        });
      }, 4000);
    });
    // Al saltar con el menu o al filtrar el catalogo, se muestra todo de una.
    document.addEventListener("click", function (e) {
      if (e.target.closest('a[href^="#"], .filtro, #eligePlataforma button, .promo__boton')) {
        document.querySelectorAll(".revela").forEach(function (el) { el.classList.add("revela--visto"); });
      }
    });
  }

  /* ---------- Fondo animado de la portada (Vanta NET) ---------- */
  // Las librerias del fondo (unos 600 KB) solo se descargan si la portada
  // no tiene foto ni video de fondo, para que la pagina cargue rapido.
  const portada = document.querySelector(".portada");
  function cargarScript(src) {
    return new Promise(function (ok, falla) {
      const s = document.createElement("script");
      s.src = src; s.async = true; s.onload = ok; s.onerror = falla;
      document.head.appendChild(s);
    });
  }
  function iniciarFondo() {
    if (!window.VANTA || !window.VANTA.NET || !window.THREE) return;
    try {
      const angosto = window.innerWidth < 640;
      const enNavidad = document.body.classList.contains("navidad");
      window.VANTA.NET({
        el: portada,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        color: enNavidad ? 0xf2c14e : 0x1fb5a8,
        backgroundColor: enNavidad ? 0x0b3324 : 0x0f3d3e,
        points: angosto ? 7 : 11,
        maxDistance: angosto ? 18 : 22,
        spacing: angosto ? 18 : 16,
        showDots: true
      });
      portada.classList.add("con-vanta");
    } catch (e) { /* queda el fondo verde */ }
  }
  // Solo en pantallas grandes: en celular gasta bateria y datos.
  if (portada && window.innerWidth >= 900 && !portada.classList.contains("con-video") && !portada.classList.contains("con-foto")) {
    window.addEventListener("load", function () {
      cargarScript("https://cdn.jsdelivr.net/npm/three@0.134.0/build/three.min.js")
        .then(function () { return cargarScript("https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.net.min.js"); })
        .then(iniciarFondo)
        .catch(function () { /* sin internet: queda el fondo verde */ });
    });
  }
})();
