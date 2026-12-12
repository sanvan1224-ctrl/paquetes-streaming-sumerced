/* =========================================================
   ANIMACIONES (opcionales)
   - Vanta.js: fondo animado de la portada (si no hay video).
   - Lenis: desplazamiento suave.
   - GSAP + ScrollTrigger: entradas suaves al bajar por la pagina.
   Si alguna libreria no carga (sin internet) la pagina funciona igual.
   Quien tenga activado "reducir movimiento" no ve animaciones.
   ========================================================= */
(function () {
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (quieto) return;

  /* ---------- Fondo animado de la portada (Vanta NET) ---------- */
  // Las librerias del fondo (unos 600 KB) solo se descargan si la portada
  // no tiene foto ni video de fondo, para que la pagina cargue rapido.
  const portada = document.querySelector(".portada");
  let fondo = null;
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
      fondo = window.VANTA.NET({
        el: portada,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        color: enNavidad ? 0xf2c14e : 0x1fb5a8,          // dorado en Navidad, si no turquesa
        backgroundColor: enNavidad ? 0x0b3324 : 0x0f3d3e, // verde pino en Navidad
        points: angosto ? 7 : 11,
        maxDistance: angosto ? 18 : 22,
        spacing: angosto ? 18 : 16,
        showDots: true
      });
      portada.classList.add("con-vanta");
    } catch (e) { fondo = null; }
    // Si despues carga el video de Boyaca, el video tiene prioridad.
    const video = document.getElementById("videoFondo");
    if (video) video.addEventListener("loadeddata", function () {
      if (fondo) { fondo.destroy(); fondo = null; portada.classList.remove("con-vanta"); }
    });
  }
  if (portada && !portada.classList.contains("con-video") && !portada.classList.contains("con-foto")) {
    cargarScript("https://cdn.jsdelivr.net/npm/three@0.134.0/build/three.min.js")
      .then(function () { return cargarScript("https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.net.min.js"); })
      .then(iniciarFondo)
      .catch(function () { /* sin internet: queda el fondo verde */ });
  }

  /* ---------- Desplazamiento suave (Lenis) ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.1,
      anchors: true, // respeta el scroll-padding-top de la cabecera fija
      autoRaf: !window.gsap
    });
    // Con el carrito abierto, el fondo no se mueve.
    const panel = document.getElementById("carrito");
    if (panel) panel.setAttribute("data-lenis-prevent", "");
    new MutationObserver(function () {
      if (document.body.classList.contains("sin-scroll")) lenis.stop(); else lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- Entradas con GSAP ---------- */
  if (!window.gsap) return;
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;

  if (lenis) {
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // Portada: aparece por partes.
  gsap.from(".portada__info > *, .portada__imagen", {
    y: 28, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.12, clearProps: "transform,opacity"
  });

  if (!ST) return;
  gsap.registerPlugin(ST);
  if (lenis) lenis.on("scroll", ST.update);

  // Titulos, tarjetas, pasos y preguntas entran al bajar.
  const piezas = ".top__item, .motivo, .seccion h2, .seccion__intro, #catalogo .tarjeta, .arma__opciones > *, .arma__resumen, .pasos li, .preguntas details";
  gsap.set(piezas, { opacity: 0, y: 36 });
  ST.batch(piezas, {
    start: "top 92%",
    once: true,
    onEnter: function (lote) {
      gsap.to(lote, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.08, overwrite: true, clearProps: "transform" });
    }
  });

  // Los filtros del catalogo cambian el alto de la pagina.
  document.querySelectorAll(".filtro").forEach(function (f) {
    f.addEventListener("click", function () {
      gsap.to("#catalogo .tarjeta:not([hidden])", { opacity: 1, y: 0, duration: 0.4, overwrite: true, clearProps: "transform" });
      ST.refresh();
    });
  });

  // Aviso: si el usuario agrega al carrito, el contador da un salto.
  const cuenta = document.getElementById("cuentaCarrito");
  if (cuenta) new MutationObserver(function () {
    gsap.fromTo(cuenta, { scale: 1.5 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
  }).observe(cuenta, { childList: true, characterData: true, subtree: true });

  window.addEventListener("load", function () { ST.refresh(); });
})();
