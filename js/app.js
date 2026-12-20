/* Paquetes Streaming Sumerced - logica de la pagina
   Los datos (precios, combos, WhatsApp) estan en js/datos.js */

(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const formato = new Intl.NumberFormat("es-CO", { style: "currency", currency: CONFIG.moneda, maximumFractionDigits: 0 });
  const pesos = (n) => formato.format(n).replace(/ /g, " ");
  const redondear = (n) => Math.round(n / 100) * 100;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const servicioPorId = (id) => SERVICIOS.find((s) => s.id === id);
  const CLAVE_CARRITO = "pss-carrito";

  /* ---------- Precios ---------- */
  function sumaServicios(ids) {
    return ids.reduce((t, id) => t + (servicioPorId(id) ? servicioPorId(id).precio : 0), 0);
  }
  function precioCombo(combo) {
    return combo.precio;
  }
  // Porcentaje de ahorro frente a comprar los servicios por separado.
  function ahorroCombo(combo) {
    const normal = sumaServicios(combo.servicios);
    return normal > combo.precio ? Math.round((1 - combo.precio / normal) * 100) : 0;
  }
  function descuentoPersonal(cantidad) {
    let pct = 0;
    Object.keys(CONFIG.descuentosCombo).map(Number).sort((a, b) => a - b).forEach((min) => {
      if (cantidad >= min) pct = CONFIG.descuentosCombo[min];
    });
    return pct;
  }
  function nombresDe(ids) {
    return ids.map((id) => servicioPorId(id) ? servicioPorId(id).nombre : id);
  }

  /* Convierte una linea del carrito en datos listos para mostrar.
     Devuelve null si el producto ya no existe en datos.js */
  function describir(linea) {
    if (linea.tipo === "servicio") {
      const s = servicioPorId(linea.ref);
      if (!s) return null;
      return { nombre: s.nombre, sub: s.plan, mensual: s.precio };
    }
    if (linea.tipo === "combo") {
      const c = COMBOS.find((x) => x.id === linea.ref);
      if (!c) return null;
      return { nombre: c.nombre, sub: nombresDe(c.servicios).join(" + ") + (ahorroCombo(c) ? ", ahorras " + ahorroCombo(c) + "%" : ""), mensual: precioCombo(c) };
    }
    if (linea.tipo === "personal") {
      const ids = linea.servicios.filter(servicioPorId);
      if (ids.length < 2) return null;
      const pct = descuentoPersonal(ids.length);
      return { nombre: "Combo personalizado", sub: nombresDe(ids).join(" + ") + ", -" + pct + "%", mensual: redondear(sumaServicios(ids) * (1 - pct / 100)) };
    }
    return null;
  }

  /* ---------- Carrito (se guarda en el navegador) ---------- */
  let carrito = [];
  try { carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || []; } catch (e) { carrito = []; }
  carrito = carrito.filter((l) => describir(l));

  function guardar() {
    try { localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito)); } catch (e) { /* modo privado */ }
  }

  function agregar(linea) {
    const existe = carrito.find((l) => l.clave === linea.clave);
    if (existe) {
      avisar("Ese producto ya esta en tu carrito");
    } else {
      carrito.push(Object.assign({ meses: CONFIG.meses[0] }, linea));
      avisar("Agregado al carrito");
    }
    guardar();
    pintarCarrito();
    const b = $("#abrirCarrito");
    b.classList.remove("salto"); void b.offsetWidth; b.classList.add("salto");
  }

  function totalCarrito() {
    return carrito.reduce((t, l) => t + describir(l).mensual * l.meses, 0);
  }

  function pintarCarrito() {
    const lista = $("#carritoItems");
    lista.innerHTML = carrito.map((l, i) => {
      const d = describir(l);
      const opciones = CONFIG.meses.map((m) => '<option value="' + m + '"' + (m === l.meses ? " selected" : "") + ">" + m + (m === 1 ? " mes" : " meses") + "</option>").join("");
      return '<li class="item">' +
        '<span class="item__nombre">' + esc(d.nombre) + "</span>" +
        '<span class="item__precio">' + pesos(d.mensual * l.meses) + "</span>" +
        '<span class="item__sub">' + esc(d.sub) + " | " + pesos(d.mensual) + " por mes</span>" +
        '<div class="item__controles">' +
          '<label>Duracion <select data-meses="' + i + '" aria-label="Duracion de ' + esc(d.nombre) + '">' + opciones + "</select></label>" +
          '<button type="button" class="quitar" data-quitar="' + i + '">Quitar</button>' +
        "</div></li>";
    }).join("");
    const vacio = carrito.length === 0;
    $("#carritoVacio").hidden = !vacio;
    $("#formPedido").hidden = vacio;
    $("#carritoTotal").textContent = pesos(totalCarrito());
    if (typeof pintarNequi === "function") pintarNequi();
    $("#cuentaCarrito").textContent = carrito.length;
  }

  $("#carritoItems").addEventListener("change", (e) => {
    const i = e.target.dataset.meses;
    if (i === undefined) return;
    carrito[i].meses = Number(e.target.value);
    guardar();
    pintarCarrito();
  });
  $("#carritoItems").addEventListener("click", (e) => {
    const i = e.target.dataset.quitar;
    if (i === undefined) return;
    carrito.splice(Number(i), 1);
    guardar();
    pintarCarrito();
    avisar("Producto quitado");
  });
  $("#vaciarCarrito").addEventListener("click", () => {
    carrito = [];
    guardar();
    pintarCarrito();
  });

  /* ---------- Abrir y cerrar carrito ---------- */
  const panel = $("#carrito"), velo = $("#velo"), botonAbrir = $("#abrirCarrito");
  function abrirCarrito() {
    panel.classList.add("abierto");
    panel.setAttribute("aria-hidden", "false");
    botonAbrir.setAttribute("aria-expanded", "true");
    velo.hidden = false;
    document.body.classList.add("sin-scroll");
    $("#cerrarCarrito").focus();
  }
  function cerrarCarrito() {
    panel.classList.remove("abierto");
    panel.setAttribute("aria-hidden", "true");
    botonAbrir.setAttribute("aria-expanded", "false");
    velo.hidden = true;
    document.body.classList.remove("sin-scroll");
    botonAbrir.focus();
  }
  botonAbrir.addEventListener("click", abrirCarrito);
  $("#cerrarCarrito").addEventListener("click", cerrarCarrito);
  $("#seguirComprando").addEventListener("click", cerrarCarrito);
  velo.addEventListener("click", cerrarCarrito);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("abierto")) cerrarCarrito(); });

  /* ---------- Catalogo ---------- */
  // Foto ilustrativa (Unsplash). Si no carga, la tarjeta se ve sin foto.
  const navidad = CONFIG.navidad && CONFIG.navidad.activa ? CONFIG.navidad : null;
  function foto(item) {
    const id = (navidad && item.fotoNavidad) || item.foto;
    if (!id) return "";
    const base = "https://images.unsplash.com/photo-" + encodeURIComponent(id) + "?auto=format&fit=crop&q=75&w=";
    return '<div class="tarjeta__marco"><img class="tarjeta__foto" src="' + base + '640" srcset="' + base + '400 400w, ' + base + '640 640w, ' + base + '960 960w" sizes="(min-width: 900px) 360px, (min-width: 640px) 50vw, 100vw" alt="" loading="lazy" decoding="async" width="640" height="360" onerror="this.parentNode.remove()"></div>';
  }
  /* ---------- Avances: trailer oficial de YouTube ---------- */
  function avanceDe(id) {
    if (typeof QUE_VER === "undefined" || !QUE_VER.plataformas) return null;
    const p = QUE_VER.plataformas.find((x) => x.id === id);
    return p && p.avance && /^[\w-]{11}$/.test(p.avance.youtube) ? p.avance : null;
  }
  function botonAvance(id) {
    const a = avanceDe(id);
    return a ? '<button type="button" class="boton-avance" data-avance="' + esc(id) + '"><span class="boton-avance__icono" aria-hidden="true"></span>Ver avance: ' + esc(a.t) + "</button>" : "";
  }
  // El avance se reproduce dentro de la misma tarjeta o del panel "Que ver",
  // en el lugar de la foto. Solo suena uno a la vez.
  let reproductorActual = null;
  function detenerAvance() {
    if (!reproductorActual) return;
    const r = reproductorActual;
    reproductorActual = null;
    const boton = r.parentNode && r.parentNode.closest(".tarjeta, #queVerPanel");
    r.remove(); // quitar el iframe detiene el video
    if (boton) boton.querySelectorAll("[data-avance]").forEach((x) => x.setAttribute("aria-pressed", "false"));
  }
  function abrirAvance(id, origen) {
    const a = avanceDe(id);
    if (!a || !origen) return;
    let lugar = null;
    const tarjeta = origen.closest(".tarjeta");
    if (tarjeta) {
      lugar = tarjeta.querySelector(".tarjeta__marco");
      if (!lugar) { // la foto no cargo: se crea el marco para el video
        lugar = document.createElement("div");
        lugar.className = "tarjeta__marco";
        tarjeta.insertBefore(lugar, tarjeta.firstChild);
      }
    } else if (origen.closest("#queVerPanel")) {
      lugar = $("#queVerPanel .qv__destacado");
    }
    if (!lugar) return;
    detenerAvance();
    const r = document.createElement("div");
    r.className = "reproductor";
    r.innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' + a.youtube + '?autoplay=1&rel=0&playsinline=1" title="Avance de ' + esc(a.t) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>' +
      '<button type="button" class="reproductor__cerrar" aria-label="Cerrar avance">&times;</button>';
    r.querySelector(".reproductor__cerrar").addEventListener("click", (e) => { e.stopPropagation(); detenerAvance(); origen.focus(); });
    lugar.appendChild(r);
    reproductorActual = r;
    (tarjeta || $("#queVerPanel")).querySelectorAll("[data-avance]").forEach((x) => x.setAttribute("aria-pressed", "true"));
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") detenerAvance(); });

  function tarjetaServicio(s) {
    return '<article class="tarjeta" data-tipo="individual" data-servicios="' + esc(s.id) + '">' + foto(s) +
      '<span class="tarjeta__tipo">' + esc(s.categoria) + "</span>" +
      "<h3>" + esc(s.nombre) + "</h3>" +
      '<p class="tarjeta__plan">' + esc(s.plan) + "</p>" +
      '<p class="tarjeta__detalle">' + esc(s.detalle) + "</p>" + botonAvance(s.id) +
      '<p class="precio"><span class="precio__valor">' + pesos(s.precio) + '</span><span class="precio__mes">/ mes</span></p>' +
      '<button class="boton boton--principal boton--ancho" data-servicio="' + esc(s.id) + '">Agregar al carrito</button>' +
      "</article>";
  }
  function tarjetaCombo(c) {
    const normal = sumaServicios(c.servicios);
    return '<article class="tarjeta tarjeta--combo' + (c.destacado ? " tarjeta--destacada" : "") + '" data-tipo="combo" data-servicios="' + esc(c.servicios.join(" ")) + '">' + foto(c) +
      (navidad ? '<span class="tarjeta__regalo">Ideal para regalar</span>' : "") +
      '<span class="tarjeta__tipo">' + (c.destacado ? "Mejor precio" : "Combo") + "</span>" +
      "<h3>" + esc(c.nombre) + "</h3>" +
      '<p class="tarjeta__detalle">' + esc(c.detalle) + "</p>" +
      '<ul class="tarjeta__incluye" aria-label="Incluye">' + nombresDe(c.servicios).map((n) => "<li>" + esc(n) + "</li>").join("") + "</ul>" +
      '<p class="precio"><span class="precio__valor">' + pesos(precioCombo(c)) + '</span><span class="precio__mes">/ mes</span>' +
      (ahorroCombo(c) ? '<span class="precio__antes">' + pesos(normal) + '</span><span class="precio__ahorro">-' + ahorroCombo(c) + "%</span>" : "") + "</p>" +
      '<button class="boton boton--principal boton--ancho" data-combo="' + esc(c.id) + '">Agregar combo</button>' +
      "</article>";
  }
  $("#catalogo").innerHTML = COMBOS.map(tarjetaCombo).join("") + SERVICIOS.map(tarjetaServicio).join("");

  /* ---------- Lista de precios (rapida de leer, arriba de todo) ---------- */
  (function () {
    const combosOrden = COMBOS.slice().sort((a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || precioCombo(a) - precioCombo(b));
    const filaCombo = (c) => {
      const a = ahorroCombo(c);
      return '<li class="lp__fila' + (c.destacado ? " lp__fila--destacada" : "") + '">' +
        '<div class="lp__info"><strong class="lp__nombre">' + esc(c.nombre) + (c.destacado ? ' <span class="lp__sello">Mejor precio</span>' : "") + "</strong>" +
        '<span class="lp__sub">' + esc(nombresDe(c.servicios).join(" + ")) + "</span>" +
        (a ? '<span class="lp__ahorro">Ahorras ' + a + "% (antes " + pesos(sumaServicios(c.servicios)) + ")</span>" : "") + "</div>" +
        '<div class="lp__precio"><strong>' + pesos(precioCombo(c)) + "</strong><small>al mes</small></div>" +
        '<button type="button" class="lp__agregar" data-combo="' + esc(c.id) + '" aria-label="Agregar ' + esc(c.nombre) + ' al carrito">+ Agregar</button>' +
        "</li>";
    };
    const filaServicio = (s) =>
      '<li class="lp__fila">' +
        '<div class="lp__info"><strong class="lp__nombre">' + esc(s.nombre) + "</strong>" +
        '<span class="lp__sub">' + esc(s.categoria) + "</span></div>" +
        '<div class="lp__precio"><strong>' + pesos(s.precio) + "</strong><small>al mes</small></div>" +
        '<button type="button" class="lp__agregar" data-servicio="' + esc(s.id) + '" aria-label="Agregar ' + esc(s.nombre) + ' al carrito">+ Agregar</button>' +
      "</li>";
    $("#preciosCombos").innerHTML = combosOrden.map(filaCombo).join("");
    $("#preciosServicios").innerHTML = SERVICIOS.slice().sort((a, b) => a.precio - b.precio).map(filaServicio).join("");
    $("#precios").addEventListener("click", (e) => {
      const b = e.target.closest(".lp__agregar");
      if (!b) return;
      if (b.dataset.servicio) agregar({ clave: "s-" + b.dataset.servicio, tipo: "servicio", ref: b.dataset.servicio });
      if (b.dataset.combo) agregar({ clave: "c-" + b.dataset.combo, tipo: "combo", ref: b.dataset.combo });
      b.textContent = "Agregado \u2713";
      b.classList.add("lp__agregar--listo");
      setTimeout(() => { b.textContent = "+ Agregar"; b.classList.remove("lp__agregar--listo"); }, 1600);
    });
  })();
  $("#numServicios").textContent = SERVICIOS.length;

  $("#catalogo").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.avance) return abrirAvance(b.dataset.avance, b);
    if (b.dataset.servicio) agregar({ clave: "s-" + b.dataset.servicio, tipo: "servicio", ref: b.dataset.servicio });
    if (b.dataset.combo) agregar({ clave: "c-" + b.dataset.combo, tipo: "combo", ref: b.dataset.combo });
  });

  /* ---------- Tendencias (fila numerada) y motivos ---------- */
  (function () {
    if (typeof TENDENCIAS === "undefined" || !TENDENCIAS.ids || !TENDENCIAS.ids.length) return;
    const items = TENDENCIAS.ids.map((id) => {
      const s = servicioPorId(id);
      if (s) return { id, tipo: "servicio", clave: "s-" + id, nombre: s.nombre, sub: s.categoria, precio: s.precio, foto: s.foto };
      const c = COMBOS.find((x) => x.id === id);
      if (c) return { id, tipo: "combo", clave: "c-" + id, nombre: c.nombre, sub: ahorroCombo(c) ? "Ahorras " + ahorroCombo(c) + "%" : nombresDe(c.servicios).join(" + "), precio: c.precio, foto: (navidad && c.fotoNavidad) || c.foto };
      return null;
    }).filter(Boolean);
    if (!items.length) return;
    $("#tituloTendencias").textContent = TENDENCIAS.titulo || "Tendencias";
    $("#listaTendencias").innerHTML = items.map((it, i) => {
      const base = "https://images.unsplash.com/photo-" + encodeURIComponent(it.foto) + "?auto=format&fit=crop&q=75&w=";
      return '<li class="top__item">' +
        '<span class="top__numero" aria-hidden="true">' + (i + 1) + "</span>" +
        '<div class="top__tarjeta">' +
          (it.foto ? '<img src="' + base + '360&h=480" srcset="' + base + "240&h=320 240w, " + base + "360&h=480 360w, " + base + '540&h=720 540w" sizes="200px" alt="" loading="lazy" decoding="async" width="360" height="480" onerror="this.remove()">' : "") +
          '<div class="top__info">' +
            '<span class="solo-lector">Puesto ' + (i + 1) + ": </span>" +
            "<h3>" + esc(it.nombre) + "</h3>" +
            "<p>" + esc(it.sub) + "</p>" +
            '<p class="top__precio">' + pesos(it.precio) + " <small>/ mes</small></p>" +
            '<button type="button" class="top__agregar" data-tipo="' + it.tipo + '" data-id="' + esc(it.id) + '">Agregar</button>' +
          "</div>" +
        "</div></li>";
    }).join("");
    $("#listaTendencias").addEventListener("click", (e) => {
      const b = e.target.closest(".top__agregar");
      if (!b) return;
      const tipo = b.dataset.tipo;
      agregar({ clave: (tipo === "combo" ? "c-" : "s-") + b.dataset.id, tipo, ref: b.dataset.id });
    });
    const fila = $("#listaTendencias");
    const mover = (dir) => fila.scrollBy({ left: dir * fila.clientWidth * 0.8, behavior: "smooth" });
    $("#topAnterior").addEventListener("click", () => mover(-1));
    $("#topSiguiente").addEventListener("click", () => mover(1));

    const iconos = {
      whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Z"/>',
      qr: '<path d="M3 3h8v8H3V3Zm2 2v4h4V5H5Zm8-2h8v8h-8V3Zm2 2v4h4V5h-4ZM3 13h8v8H3v-8Zm2 2v4h4v-4H5Zm8-2h2v2h-2v-2Zm2 2h2v2h-2v-2Zm2-2h4v2h-2v2h-2v-4Zm-4 4h2v4h-2v-4Zm4 2h4v2h-4v-2Zm2-2h2v2h-2v-2Z"/>',
      descuento: '<path d="M21.4 11.6 12.4 2.6A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7c0 .5.2 1 .6 1.4l9 9a2 2 0 0 0 2.8 0l7-7a2 2 0 0 0 0-2.8ZM6.5 8A1.5 1.5 0 1 1 6.5 5a1.5 1.5 0 0 1 0 3Z"/>',
      ayuda: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 17h-2v-2h2v2Zm2.1-7.7-.9.9A3.4 3.4 0 0 0 13 15h-2v-.5c0-1.1.4-2.1 1.2-2.8l1.2-1.3A2 2 0 1 0 10 9H8a4 4 0 1 1 7.1 2.3Z"/>'
    };
    if (typeof MOTIVOS !== "undefined" && MOTIVOS.length) {
      $("#listaMotivos").innerHTML = MOTIVOS.map((m) =>
        '<article class="motivo"><h3>' + esc(m.titulo) + "</h3><p>" + esc(m.texto) + "</p>" +
        '<svg class="motivo__icono" viewBox="0 0 24 24" aria-hidden="true">' + (iconos[m.icono] || iconos.ayuda) + "</svg></article>"
      ).join("");
    } else {
      $(".motivos__titulo").remove();
    }
    $("#tendencias").hidden = false;
  })();

  /* ---------- Que ver en cada plataforma (pestanas) ---------- */
  (function () {
    if (typeof QUE_VER === "undefined" || !QUE_VER.plataformas) return;
    const lista = QUE_VER.plataformas.filter((p) => servicioPorId(p.id) && p.titulos && p.titulos.length);
    if (!lista.length) return;
    const pestanas = $("#queVerPestanas"), panel = $("#queVerPanel");
    if (QUE_VER.actualizado) $("#queVerFecha").textContent = "Actualizado: " + QUE_VER.actualizado + ".";

    // Sonido propio y corto (no es el tono de ninguna plataforma).
    // Cada pestana tiene su propia combinacion de notas.
    let ctx = null;
    const escalas = [[523, 659, 784], [587, 740, 880], [494, 622, 740], [659, 784, 988], [440, 554, 659], [392, 494, 587], [698, 880, 1047]];
    function sonar(i) {
      if (localStorage.getItem("pss-musica") === "no") return; // el visitante silencio la pagina
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const notas = escalas[i % escalas.length];
        notas.forEach((f, k) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          const t = ctx.currentTime + k * 0.09;
          o.type = "triangle"; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
          o.connect(g).connect(ctx.destination);
          o.start(t); o.stop(t + 0.4);
        });
      } catch (e) { /* sin audio */ }
    }

    pestanas.innerHTML = lista.map((p, i) =>
      '<button type="button" role="tab" class="qv__pestana" id="qv-tab-' + i + '" aria-controls="queVerPanel" aria-selected="false" tabindex="-1" data-i="' + i + '">' + esc(servicioPorId(p.id).nombre) + "</button>"
    ).join("");

    function mostrar(i, conSonido) {
      const p = lista[i], s = servicioPorId(p.id);
      pestanas.querySelectorAll(".qv__pestana").forEach((b, k) => {
        b.setAttribute("aria-selected", k === i ? "true" : "false");
        b.tabIndex = k === i ? 0 : -1;
      });
      panel.setAttribute("aria-labelledby", "qv-tab-" + i);
      const base = "https://images.unsplash.com/photo-" + encodeURIComponent(s.foto) + "?auto=format&fit=crop&q=75&w=";
      panel.innerHTML =
        '<div class="qv__destacado">' +
          (s.foto ? '<img src="' + base + '900&h=600" srcset="' + base + "600&h=400 600w, " + base + "900&h=600 900w, " + base + '1300&h=866 1300w" sizes="(min-width: 900px) 45vw, 100vw" alt="" decoding="async" width="900" height="600" onerror="this.remove()">' : "") +
          '<div class="qv__marca"><span class="qv__etiqueta">' + esc(p.etiqueta || "Tendencias") + "</span><h3>" + esc(s.nombre) + "</h3><p>" + esc(s.categoria) + "</p></div>" +
        "</div>" +
        '<div class="qv__detalle">' +
          '<ol class="qv__lista">' + p.titulos.map((x) => "<li><strong>" + esc(x.t) + "</strong>" + (x.n ? "<span>" + esc(x.n) + "</span>" : "") + "</li>").join("") + "</ol>" +
          botonAvance(s.id) +
          '<div class="qv__compra"><p class="precio"><span class="precio__valor">' + pesos(s.precio) + '</span><span class="precio__mes">/ mes</span></p>' +
          '<button type="button" class="boton boton--principal" data-servicio="' + esc(s.id) + '">Agregar ' + esc(s.nombre) + "</button></div>" +
        "</div>";
      if (window.gsap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.gsap.from(panel.querySelectorAll(".qv__destacado, .qv__lista li, .qv__compra"), { opacity: 0, y: 16, duration: 0.45, stagger: 0.05, ease: "power2.out", clearProps: "all" });
      }
      // Al elegir una pestana arranca solo su avance; si no tiene, suena el tono corto.
      const botonVideo = conSonido && panel.querySelector("[data-avance]");
      if (botonVideo) abrirAvance(s.id, botonVideo);
      else if (conSonido) sonar(i);
    }

    pestanas.addEventListener("click", (e) => {
      const b = e.target.closest(".qv__pestana");
      if (b) mostrar(Number(b.dataset.i), true);
    });
    pestanas.addEventListener("keydown", (e) => {
      const actual = Number(document.activeElement.dataset.i);
      if (isNaN(actual)) return;
      let sig = null;
      if (e.key === "ArrowRight") sig = (actual + 1) % lista.length;
      if (e.key === "ArrowLeft") sig = (actual - 1 + lista.length) % lista.length;
      if (e.key === "Home") sig = 0;
      if (e.key === "End") sig = lista.length - 1;
      if (sig === null) return;
      e.preventDefault();
      mostrar(sig, true);
      pestanas.children[sig].focus();
    });
    panel.addEventListener("click", (e) => {
      const v = e.target.closest("[data-avance]");
      if (v) return abrirAvance(v.dataset.avance, v);
      const b = e.target.closest("[data-servicio]");
      if (b) agregar({ clave: "s-" + b.dataset.servicio, tipo: "servicio", ref: b.dataset.servicio });
    });
    mostrar(0, false);
    $("#que-ver").hidden = false;
  })();

  /* ---------- Elegir plataforma desde la portada ---------- */
  // Al tocar una plataforma, el catalogo muestra su plan individual y los
  // combos que la incluyen, y la pagina baja hasta alli.
  let plataformaElegida = null;
  function mostrarPlataforma(id) {
    const s = servicioPorId(id);
    if (!s) return;
    plataformaElegida = id;
    document.querySelectorAll(".filtro").forEach((x) => {
      const todos = x.dataset.filtro === "todos";
      x.classList.toggle("activo", todos);
      x.setAttribute("aria-pressed", todos ? "true" : "false");
    });
    document.querySelectorAll("#eligePlataforma button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === id ? "true" : "false"));
    const cat = $("#catalogo");
    const tarjetas = [...cat.querySelectorAll(".tarjeta")];
    const individual = tarjetas.filter((t) => t.dataset.tipo === "individual" && t.dataset.servicios === id);
    const combos = tarjetas.filter((t) => t.dataset.tipo === "combo" && t.dataset.servicios.split(" ").indexOf(id) > -1);
    tarjetas.forEach((t) => { t.hidden = individual.indexOf(t) === -1 && combos.indexOf(t) === -1; });
    // Primero el plan individual y luego los combos que lo traen.
    individual.concat(combos).forEach((t) => cat.appendChild(t));
    $("#avisoPlataformaTexto").textContent = combos.length
      ? s.nombre + ": plan individual y " + combos.length + (combos.length === 1 ? " combo que lo incluye." : " combos que lo incluyen.")
      : s.nombre + ": plan individual.";
    $("#avisoPlataforma").hidden = false;
    if (window.gsap) window.gsap.to(individual.concat(combos), { opacity: 1, y: 0, duration: 0.4, overwrite: true, clearProps: "transform" });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    // Baja al catalogo usando el enlace del menu (respeta el desplazamiento suave).
    const ir = document.querySelector('.menu a[href="#planes"]');
    if (ir) ir.click(); else $("#planes").scrollIntoView();
    // Arranca solo el avance de la plataforma elegida, dentro de su tarjeta.
    const botonVideo = individual[0] && individual[0].querySelector("[data-avance]");
    if (botonVideo) abrirAvance(id, botonVideo); else detenerAvance();
  }
  function verTodoCatalogo() {
    plataformaElegida = null;
    detenerAvance();
    $("#avisoPlataforma").hidden = true;
    document.querySelectorAll("#eligePlataforma button").forEach((b) => b.setAttribute("aria-pressed", "false"));
    const cat = $("#catalogo");
    // Orden original: combos y luego planes individuales.
    COMBOS.concat([]).forEach((c) => { const t = cat.querySelector('[data-tipo="combo"] [data-combo="' + c.id + '"]'); if (t) cat.appendChild(t.closest(".tarjeta")); });
    SERVICIOS.forEach((s) => { const t = cat.querySelector('[data-servicio="' + s.id + '"]'); if (t) cat.appendChild(t.closest(".tarjeta")); });
    cat.querySelectorAll(".tarjeta").forEach((t) => { t.hidden = false; });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  (function () {
    const caja = $("#eligePlataforma");
    if (!caja) return;
    caja.innerHTML = SERVICIOS.map((s) =>
      '<button type="button" data-id="' + esc(s.id) + '" aria-pressed="false">' + esc(s.nombre) + ' <small class="elige__precio">' + pesos(s.precio) + "</small></button>"
    ).join("");
    caja.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-id]");
      if (b) mostrarPlataforma(b.dataset.id);
    });
    $("#verTodoCatalogo").addEventListener("click", verTodoCatalogo);
  })();

  document.querySelectorAll(".filtro").forEach((f) => {
    f.addEventListener("click", () => {
      document.querySelectorAll(".filtro").forEach((x) => { x.classList.remove("activo"); x.setAttribute("aria-pressed", "false"); });
      f.classList.add("activo");
      f.setAttribute("aria-pressed", "true");
      const filtro = f.dataset.filtro;
      if (plataformaElegida) verTodoCatalogo();
      document.querySelectorAll("#catalogo .tarjeta").forEach((t) => {
        t.hidden = filtro !== "todos" && t.dataset.tipo !== filtro;
      });
    });
  });

  /* ---------- Arma tu combo ---------- */
  $("#armaOpciones").innerHTML = SERVICIOS.map((s) =>
    '<label class="opcion"><input type="checkbox" value="' + esc(s.id) + '"><span><strong>' + esc(s.nombre) + "</strong><small>" + pesos(s.precio) + " / mes</small></span></label>"
  ).join("");

  function elegidos() {
    return Array.from(document.querySelectorAll("#armaOpciones input:checked")).map((i) => i.value);
  }
  function pintarArma() {
    const ids = elegidos();
    const sub = sumaServicios(ids);
    const pct = ids.length >= 2 ? descuentoPersonal(ids.length) : 0;
    $("#armaLista").textContent = ids.length ? nombresDe(ids).join(" + ") : "Aun no eliges servicios.";
    $("#armaSubtotal").textContent = pesos(sub);
    $("#armaDescuento").textContent = pct + "%";
    $("#armaTotal").textContent = pesos(redondear(sub * (1 - pct / 100)));
    $("#armaAgregar").disabled = ids.length < 2;
    const niveles = Object.keys(CONFIG.descuentosCombo).map(Number).sort((a, b) => a - b);
    const siguiente = niveles.find((n) => n > ids.length);
    let pista = "";
    if (ids.length < 2) pista = "Elige al menos 2 servicios para tener descuento.";
    else if (siguiente) pista = "Agrega " + (siguiente - ids.length) + " mas y obtienes " + CONFIG.descuentosCombo[siguiente] + "% de descuento.";
    else pista = "Tienes el descuento maximo.";
    $("#armaPista").textContent = pista;
  }
  $("#armaOpciones").addEventListener("change", pintarArma);
  $("#armaAgregar").addEventListener("click", () => {
    const ids = elegidos();
    if (ids.length < 2) return;
    const orden = ids.slice().sort();
    agregar({ clave: "p-" + orden.join("-"), tipo: "personal", servicios: orden });
    document.querySelectorAll("#armaOpciones input").forEach((i) => { i.checked = false; });
    pintarArma();
  });

  /* ---------- Pedido por WhatsApp ---------- */
  $("#campoPago").innerHTML = CONFIG.formasDePago.map((p) => "<option>" + esc(p) + "</option>").join("");

  /* ---------- Pago por Nequi ---------- */
  const nequi = CONFIG.nequi || {};
  const digitosNequi = String(nequi.numero || "").replace(/\D/g, "");
  const numeroNequi = digitosNequi.length === 10 ? digitosNequi.slice(0, 3) + " " + digitosNequi.slice(3, 6) + " " + digitosNequi.slice(6) : digitosNequi;
  function esNequi(pago) { return /nequi/i.test(pago) && digitosNequi !== ""; }
  $("#nequiNumero").textContent = numeroNequi;
  if (nequi.titular) { $("#nequiTitular").textContent = "A nombre de: " + nequi.titular; $("#nequiTitular").hidden = false; }
  if (String(nequi.enlace || "").indexOf("https://") === 0) { $("#enlaceNequi").href = nequi.enlace; $("#enlaceNequi").hidden = false; }
  if (nequi.qr) {
    const img = $("#nequiQRImagen");
    img.addEventListener("load", () => { $("#nequiQR").hidden = false; });
    img.addEventListener("error", () => { $("#nequiQR").remove(); });
    img.src = nequi.qr;
    $("#nequiQRDescargar").href = nequi.qr;
  }
  function pintarNequi() {
    $("#pagoNequi").hidden = !esNequi($("#campoPago").value);
    $("#nequiTotal").textContent = pesos(totalCarrito());
  }
  $("#campoPago").addEventListener("change", pintarNequi);
  $("#copiarNequi").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(digitosNequi); avisar("Numero Nequi copiado"); }
    catch (err) { window.prompt("Numero Nequi:", digitosNequi); }
  });

  function textoPedido(datos) {
    const lineas = carrito.map((l, i) => {
      const d = describir(l);
      return (i + 1) + ". " + d.nombre + " (" + d.sub + ") x " + l.meses + (l.meses === 1 ? " mes" : " meses") + ": " + pesos(d.mensual * l.meses);
    });
    const partes = [
      "Hola, quiero hacer este pedido en " + CONFIG.nombre + ":",
      "",
      lineas.join("\n"),
      "",
      "Total estimado: " + pesos(totalCarrito()),
      "",
      "Nombre: " + datos.nombre
    ];
    if (datos.ciudad) partes.push("Ciudad: " + datos.ciudad);
    partes.push("Forma de pago: " + datos.pago);
    if (esNequi(datos.pago)) partes.push("Pago por Nequi al " + numeroNequi + ". Envio el comprobante por este chat.");
    if (datos.nota) partes.push("Comentario: " + datos.nota);
    partes.push("", "Quedo atento a la confirmacion. Gracias.");
    return partes.join("\n");
  }
  /* En celular wa.me abre la app de WhatsApp directamente.
     En computador se abre WhatsApp Web, que funciona sin instalar nada
     (la primera vez pide escanear el codigo QR con el celular). */
  const esCelular = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  function enlaceWhatsapp(texto, numero) {
    const tel = numero === undefined ? CONFIG.whatsapp.replace(/\D/g, "") : numero;
    const msg = encodeURIComponent(texto);
    if (esCelular) return "https://wa.me/" + tel + "?text=" + msg;
    return "https://web.whatsapp.com/send?" + (tel ? "phone=" + tel + "&" : "") + "text=" + msg;
  }
  const telefono = CONFIG.whatsapp.replace(/\D/g, "");
  function enlaceApp(texto) { return "https://wa.me/" + telefono + "?text=" + encodeURIComponent(texto); }
  function enlaceWeb(texto) { return "https://web.whatsapp.com/send?phone=" + telefono + "&text=" + encodeURIComponent(texto); }
  // Numero visible en la pagina, ejemplo 573136781332 -> 313 678 1332
  const local = telefono.slice(-10);
  const numeroVisible = local.slice(0, 3) + " " + local.slice(3, 6) + " " + local.slice(6);
  document.querySelectorAll(".numero-whatsapp").forEach((a) => {
    a.textContent = numeroVisible;
    a.href = enlaceApp("Hola, quiero informacion sobre los planes de " + CONFIG.nombre + ".");
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* En celular se va directo (la app de WhatsApp toma el control; asi tambien
     funciona dentro de Instagram o Facebook, que bloquean ventanas nuevas).
     En computador abre una pestana nueva; si el navegador la bloquea, va directo. */
  function abrirWhatsapp(url) {
    if (esCelular) { location.href = url; return; }
    const ventana = window.open(url, "_blank");
    if (ventana) ventana.opener = null;
    else location.href = url;
  }

  $("#formPedido").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = $("#campoNombre").value.trim();
    if (!carrito.length) return;
    if (!nombre) {
      $("#errorPedido").textContent = "Escribe tu nombre para enviar el pedido.";
      $("#campoNombre").focus();
      return;
    }
    $("#errorPedido").textContent = "";
    const texto = textoPedido({
      nombre: nombre,
      ciudad: $("#campoCiudad").value.trim(),
      pago: $("#campoPago").value,
      nota: $("#campoNota").value.trim()
    });
    // Opciones de respaldo por si el navegador no abre WhatsApp.
    $("#respaldoApp").href = enlaceApp(texto);
    $("#respaldoWeb").href = enlaceWeb(texto);
    $("#copiarPedido").dataset.texto = texto;
    $("#respaldoWhatsapp").hidden = false;
    abrirWhatsapp(enlaceWhatsapp(texto));
  });

  $("#copiarPedido").addEventListener("click", async (e) => {
    const texto = e.currentTarget.dataset.texto || "";
    try {
      await navigator.clipboard.writeText(texto);
      avisar("Pedido copiado. Pegalo en el chat de WhatsApp.");
    } catch (err) {
      window.prompt("Copia el pedido:", texto);
    }
  });

  /* Compartir en el estado de WhatsApp: en celular abre el menu de compartir
     (alli se elige WhatsApp y luego "Mi estado"). En computador abre WhatsApp
     con el texto listo para enviar o copiar. */
  function textoPromo() {
    const top = COMBOS.slice().sort((a, b) => ahorroCombo(b) - ahorroCombo(a))[0];
    return CONFIG.nombre + ": planes y combos de streaming (" + SERVICIOS.map((s) => s.nombre).join(", ") + ")." +
      (top && ahorroCombo(top) ? " " + top.nombre + " con " + ahorroCombo(top) + "% de ahorro." : "") +
      " Pide en linea: " + location.href.split("#")[0];
  }
  $("#compartirEstado").addEventListener("click", async () => {
    const texto = textoPromo();
    if (navigator.share) {
      try { await navigator.share({ title: CONFIG.nombre, text: texto }); return; }
      catch (err) { if (err && err.name === "AbortError") return; }
    }
    abrirWhatsapp(enlaceWhatsapp(texto, ""));
  });

  $("#flotanteWhatsapp").href = enlaceWhatsapp("Hola, quiero informacion sobre los planes de " + CONFIG.nombre + ".");
  if ($("#heroWhatsapp")) $("#heroWhatsapp").href = $("#flotanteWhatsapp").href;
  if ($("#preciosWhatsapp")) $("#preciosWhatsapp").href = enlaceWhatsapp("Hola, vi la lista de precios de " + CONFIG.nombre + " y quiero informacion.");

  /* ---------- Franja de promocion (CONFIG.promo) ---------- */
  (function () {
    const p = CONFIG.promo;
    if (!p || !p.activa || !p.texto) return;
    if (p.hasta) {
      const fin = new Date(p.hasta + "T23:59:59");
      if (!isNaN(fin) && new Date() > fin) return; // ya vencio
    }
    $("#promoTexto").textContent = p.texto;
    const b = $("#promoBoton");
    if (p.boton && p.plataforma && servicioPorId(p.plataforma)) {
      b.textContent = p.boton;
      b.addEventListener("click", () => mostrarPlataforma(p.plataforma));
    } else {
      b.remove();
    }
    // Va debajo de la cinta de Navidad si existe.
    const cinta = document.querySelector(".cinta-navidad");
    if (cinta) cinta.insertAdjacentElement("afterend", $("#promo"));
    $("#promo").hidden = false;
  })();

  /* ---------- Recomendar a un amigo ---------- */
  if ($("#recomendar")) $("#recomendar").addEventListener("click", () => {
    const url = CONFIG.enlacePagina || location.href.split("#")[0];
    const texto = "Mira estos planes de streaming: Netflix, HBO Max, ViX, Win Sports+ y mas desde $10.000 al mes, con combos que ahorran. " + url;
    if (navigator.share && esCelular) {
      navigator.share({ title: CONFIG.nombre, text: texto }).catch(() => {});
    } else {
      abrirWhatsapp(enlaceWhatsapp(texto, ""));
    }
  });

  /* ---------- Preguntas y detalles ---------- */
  $("#listaPreguntas").innerHTML = PREGUNTAS.map((q) => "<details><summary>" + esc(q.p) + "</summary><p>" + esc(q.r) + "</p></details>").join("");
  $("#avisoPrecios").hidden = !CONFIG.preciosDeEjemplo;
  $("#anio").textContent = new Date().getFullYear();

  let temporizador;
  function avisar(msg) {
    const a = $("#aviso");
    a.textContent = msg;
    a.classList.add("visible");
    clearTimeout(temporizador);
    temporizador = setTimeout(() => a.classList.remove("visible"), 1800);
  }

  /* ---------- Video de fondo de la portada ---------- */
  (function () {
    const v = CONFIG.videoFondo;
    const video = $("#videoFondo");
    if (!v || !v.archivo || !video) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    video.addEventListener("loadeddata", () => {
      video.hidden = false;
      video.closest(".portada").classList.add("con-video");
      if (v.credito) { $("#creditoVideo").textContent = v.credito; $("#creditoVideo").hidden = false; }
      if (quieto) video.pause(); else video.play().catch(() => {});
    });
    // Si el archivo no existe, se queda el fondo verde sin mostrar error.
    video.addEventListener("error", () => { video.remove(); }, true);
    video.src = v.archivo;
  })();

  const maxAhorro = Math.max(0, ...COMBOS.map(ahorroCombo));
  $("#maxAhorro").textContent = maxAhorro ? "Hasta " + maxAhorro + "%" : "Ahorro";

  /* ---------- Tema de Navidad (CONFIG.navidad en datos.js) ---------- */
  if (navidad) {
    document.body.classList.add("navidad");
    if (navidad.etiqueta) $(".portada .etiqueta").textContent = navidad.etiqueta;
    if (navidad.mensaje) {
      const cinta = document.createElement("p");
      cinta.className = "cinta-navidad";
      const mensaje = document.createElement("span");
      mensaje.className = "cinta-navidad__mensaje";
      mensaje.textContent = navidad.mensaje;
      cinta.appendChild(mensaje);
      $(".cabecera").insertAdjacentElement("afterend", cinta);
    }
    const imgPortada = $(".portada__imagen img");
    if (imgPortada && navidad.fotoPortada) {
      const base = "https://images.unsplash.com/photo-" + encodeURIComponent(navidad.fotoPortada) + "?auto=format&fit=crop&q=75&w=";
      imgPortada.srcset = base + "600 600w, " + base + "900 900w, " + base + "1300 1300w";
      imgPortada.src = base + "900";
      imgPortada.alt = navidad.textoFotoPortada || "";
    }
    // Foto de fondo de la portada (si no carga, queda el fondo animado).
    if (navidad.fondoPortada) {
      const portada = $(".portada");
      // En celular se usa la foto liviana (carga mucho mas rapido con datos).
      const archivoFondo = (navidad.fondoPortadaMovil && window.innerWidth < 760) ? navidad.fondoPortadaMovil : navidad.fondoPortada;
      portada.classList.add("con-foto");
      // Ruta completa: una variable CSS se resolveria desde la carpeta css/.
      const rutaFondo = new URL(archivoFondo, location.href).href;
      portada.style.setProperty("--fondo-portada", 'url("' + rutaFondo.replace(/"/g, "%22") + '")');
      const prueba = new Image();
      prueba.onerror = () => portada.classList.remove("con-foto");
      prueba.src = archivoFondo;
    }
    // Nieve suave en la portada (se oculta si el usuario pide menos movimiento).
    const nieve = document.createElement("div");
    nieve.className = "nieve";
    nieve.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 36; i++) {
      const copo = document.createElement("span");
      const tam = 3 + Math.random() * 5;
      copo.style.cssText = "left:" + (Math.random() * 100) + "%;width:" + tam + "px;height:" + tam + "px;" +
        "animation-duration:" + (7 + Math.random() * 8) + "s;animation-delay:-" + (Math.random() * 15) + "s;opacity:" + (0.4 + Math.random() * 0.5);
      nieve.appendChild(copo);
    }
    $(".portada").insertBefore(nieve, $(".portada__contenido"));
    if (navidad.despedida) {
      const fiestas = document.createElement("p");
      fiestas.className = "pie__fiestas";
      fiestas.textContent = navidad.despedida;
      $(".pie .contenedor").insertBefore(fiestas, $(".pie .contenedor").firstChild);
    }
  }

  /* ---------- Musica de fondo (CONFIG.musica en datos.js) ---------- */
  (function () {
    const m = CONFIG.musica;
    const boton = $("#botonMusica");
    if (!m || !m.archivo || !boton) return;
    const audio = new Audio();
    audio.src = m.archivo;
    audio.loop = true;
    audio.preload = "none";
    audio.volume = Math.min(1, Math.max(0, Number(m.volumen) || 0.3));
    let sonabaAntes = false;
    boton.hidden = false;

    function pintar() {
      const suena = !audio.paused;
      boton.classList.toggle("sonando", suena);
      boton.setAttribute("aria-pressed", suena ? "true" : "false");
      $("#textoMusica").textContent = suena ? "Pausar musica" : "Poner musica";
      boton.title = suena ? "Pausar musica" : "Poner musica";
    }
    function sonar() { audio.play().then(pintar).catch(pintar); }
    audio.addEventListener("pause", pintar);
    audio.addEventListener("play", pintar);
    // Si el archivo no existe, el boton desaparece.
    audio.addEventListener("error", () => { boton.remove(); quitarInicio(); });

    boton.addEventListener("click", () => {
      quitarInicio();
      if (audio.paused) { localStorage.removeItem("pss-musica"); sonar(); }
      else { localStorage.setItem("pss-musica", "no"); audio.pause(); }
    });

    // Primer toque en la pagina: empieza la musica (si el visitante no la apago antes).
    const eventos = ["pointerdown", "keydown"];
    function alPrimerToque(e) {
      if (boton.contains(e.target)) return;
      quitarInicio();
      sonar();
    }
    function quitarInicio() { eventos.forEach((ev) => document.removeEventListener(ev, alPrimerToque, true)); }
    if (m.empezarAlTocar && localStorage.getItem("pss-musica") !== "no") {
      eventos.forEach((ev) => document.addEventListener(ev, alPrimerToque, true));
    }

    // Se pausa al salir a WhatsApp u otra pestana y vuelve al regresar.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { sonabaAntes = !audio.paused; audio.pause(); }
      else if (sonabaAntes) sonar();
    });
    pintar();
  })();

  /* ---------- App instalable (celular y PC) ---------- */
  (function () {
    const boton = $("#botonInstalar"), guia = $("#guiaInstalar");
    if (!boton) return;
    const instalada = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    let pedido = null;

    // Chrome, Edge, Samsung Internet, Opera (Android y PC): boton propio.
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      pedido = e;
      if (!instalada) boton.hidden = false;
    });
    window.addEventListener("appinstalled", () => { boton.hidden = true; pedido = null; avisar("App instalada"); });

    // iPhone y iPad (Safari): se instala desde Compartir, se muestra la guia.
    if (esIOS && !instalada) boton.hidden = false;

    boton.addEventListener("click", () => {
      if (pedido) {
        pedido.prompt();
        pedido.userChoice.finally(() => { pedido = null; boton.hidden = true; });
      } else if (esIOS) {
        guia.hidden = false;
        $("#cerrarGuia").focus();
      }
    });
    $("#cerrarGuia").addEventListener("click", () => { guia.hidden = true; boton.focus(); });

    // Service worker: permite instalar y abrir sin conexion.
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
      window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
    }
  })();

  /* ---------- Foto de la portada: se carga una sola vez ---------- */
  // En Navidad ya se puso la foto navidena; si no, se usa la normal.
  (function () {
    const img = $(".portada__imagen img");
    if (img && !img.getAttribute("src") && img.dataset.src) {
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
    }
  })();

  /* ---------- Portada: palabra que cambia en el titulo ---------- */
  (function () {
    const el = $("#rotaPalabra");
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const palabras = ["plataformas", "series", "peliculas", "novelas", "partidos"];
    let i = 0;
    setInterval(() => {
      el.classList.add("rota--sale");
      setTimeout(() => {
        i = (i + 1) % palabras.length;
        el.textContent = palabras[i];
        el.classList.remove("rota--sale");
      }, 350);
    }, 2400);
  })();

  /* ---------- Cuenta regresiva a Navidad en la cinta ---------- */
  (function () {
    const cinta = document.querySelector(".cinta-navidad");
    if (!cinta) return;
    const hoy = new Date();
    const navidadFecha = new Date(hoy.getFullYear(), 11, 25);
    const dias = Math.ceil((navidadFecha - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 86400000);
    if (dias > 0 && dias <= 31) {
      const s = document.createElement("strong");
      s.className = "cinta-navidad__cuenta";
      s.textContent = dias === 1 ? "Falta 1 dia para Navidad" : "Faltan " + dias + " dias para Navidad";
      cinta.appendChild(document.createTextNode(" "));
      cinta.appendChild(s);
      cinta.classList.add("cinta-navidad--con-cuenta");
    } else if (dias === 0) {
      cinta.textContent = "Feliz Navidad. Gracias por elegir " + CONFIG.nombre + ".";
    }
  })();

  /* ---------- Sello "Top" en las tarjetas que estan en tendencia ---------- */
  if (typeof TENDENCIAS !== "undefined" && TENDENCIAS.ids) {
    TENDENCIAS.ids.slice(0, 3).forEach((id, i) => {
      const boton = document.querySelector('#catalogo [data-servicio="' + id + '"], #catalogo [data-combo="' + id + '"]');
      const tarjeta = boton && boton.closest(".tarjeta");
      if (!tarjeta) return;
      const sello = document.createElement("span");
      sello.className = "tarjeta__top";
      sello.textContent = "Top " + (i + 1) + " en tendencia";
      tarjeta.appendChild(sello);
    });
  }

  /* ---------- Sumi: robot asistente automatico (sin IA ni servidor) ----------
     Responde con los datos de esta pagina (precios, combos, pagos, que ver).
     No pide ni guarda contrasenas, tarjetas ni cuentas. Para lo demas
     pasa la conversacion a una persona por WhatsApp. */
  (function () {
    const ROBOT_SVG =
      '<svg viewBox="0 0 64 64" aria-hidden="true" class="sumi">' +
        '<line x1="32" y1="4" x2="32" y2="12" stroke="#0f3d3e" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle class="sumi__antena" cx="32" cy="5" r="3.6" fill="#f2c14e"/>' +
        '<rect x="7" y="22" width="5" height="12" rx="2.5" fill="#146c6a"/><rect x="52" y="22" width="5" height="12" rx="2.5" fill="#146c6a"/>' +
        '<rect x="10" y="11" width="44" height="34" rx="14" fill="#1fb5a8"/>' +
        '<rect x="15" y="16" width="34" height="23" rx="9" fill="#0f3d3e"/>' +
        '<g class="sumi__ojos"><ellipse cx="25" cy="26" rx="3.4" ry="4.2" fill="#7ff5e4"/><ellipse cx="39" cy="26" rx="3.4" ry="4.2" fill="#7ff5e4"/></g>' +
        '<path d="M26 32.5q6 4.5 12 0" stroke="#7ff5e4" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<rect x="18" y="46" width="28" height="14" rx="6" fill="#146c6a"/>' +
        '<circle cx="27" cy="53" r="2.2" fill="#f2c14e"/><circle cx="37" cy="53" r="2.2" fill="#d8f3ef"/>' +
      "</svg>";

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "robot-boton";
    boton.setAttribute("aria-label", "Abrir a Sumi, el asistente automatico");
    boton.setAttribute("aria-expanded", "false");
    boton.innerHTML = ROBOT_SVG + '<span class="robot-globo" hidden>Hola, soy Sumi. Te ayudo a elegir?</span>';

    const chat = document.createElement("section");
    chat.className = "robot-chat";
    chat.hidden = true;
    chat.setAttribute("role", "dialog");
    chat.setAttribute("aria-label", "Chat con Sumi, asistente automatico");
    chat.innerHTML =
      '<header class="robot-chat__cabeza">' + ROBOT_SVG +
        '<div><p class="robot-chat__nombre">Sumi</p><p class="robot-chat__rol">Asistente automatico de ' + esc(CONFIG.nombre) + "</p></div>" +
        '<button type="button" class="robot-chat__cerrar" aria-label="Cerrar chat">&times;</button>' +
      "</header>" +
      '<div class="robot-chat__mensajes" aria-live="polite" data-lenis-prevent></div>' +
      '<div class="robot-chat__opciones" data-lenis-prevent></div>' +
      '<form class="robot-chat__form"><label class="solo-lector" for="robotTexto">Escribe tu pregunta</label>' +
        '<input id="robotTexto" type="text" autocomplete="off" maxlength="200" placeholder="Escribe tu pregunta...">' +
        '<button type="submit" class="boton boton--principal">Enviar</button></form>';
    document.body.appendChild(boton);
    document.body.appendChild(chat);

    const mensajes = chat.querySelector(".robot-chat__mensajes");
    const opciones = chat.querySelector(".robot-chat__opciones");
    const campo = chat.querySelector("#robotTexto");
    const globo = boton.querySelector(".robot-globo");
    let empezado = false;

    function normal(t) { return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
    function bajar() { mensajes.scrollTop = mensajes.scrollHeight; }

    // Mensaje del robot. acciones = [{ texto, hacer }] botones dentro del mensaje.
    function dice(html, acciones) {
      const m = document.createElement("div");
      m.className = "robot-msg robot-msg--sumi";
      m.innerHTML = "<p>" + html + "</p>";
      (acciones || []).forEach((a) => {
        const b = document.createElement(a.enlace ? "a" : "button");
        b.className = "robot-msg__accion" + (a.whatsapp ? " robot-msg__accion--wa" : "");
        b.textContent = a.texto;
        if (a.enlace) { b.href = a.enlace; b.target = "_blank"; b.rel = "noopener"; } else { b.type = "button"; b.addEventListener("click", a.hacer); }
        m.appendChild(b);
      });
      mensajes.appendChild(m);
      bajar();
    }
    function usuario(texto) {
      const m = document.createElement("div");
      m.className = "robot-msg robot-msg--yo";
      m.textContent = texto;
      mensajes.appendChild(m);
      bajar();
    }
    function sugerir(lista) {
      opciones.innerHTML = "";
      lista.forEach((t) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "robot-chip";
        b.textContent = t;
        b.addEventListener("click", () => preguntar(t));
        opciones.appendChild(b);
      });
    }
    const MENU = ["Que me recomiendas?", "Ver precios", "Combos con descuento", "Como pago?", "Que hay para ver?", "Hablar con una persona"];

    function irA(id) { cerrar(); const a = document.querySelector('.menu a[href="#' + id + '"]'); if (a) a.click(); else { const s = document.getElementById(id); if (s) s.scrollIntoView(); } }
    function waPersona(tema) {
      return { texto: "Escribir por WhatsApp", whatsapp: true, enlace: enlaceWhatsapp("Hola, vengo de la pagina " + CONFIG.nombre + ". " + (tema || "Quiero informacion.")) };
    }
    function accionAgregarServicio(s) { return { texto: "Agregar " + s.nombre + " (" + pesos(s.precio) + ")", hacer: () => { agregar({ clave: "s-" + s.id, tipo: "servicio", ref: s.id }); dice("Listo, agregue " + esc(s.nombre) + " a tu carrito. Cuando quieras, abre el carrito y envia el pedido por WhatsApp.", [{ texto: "Abrir carrito", hacer: () => { cerrar(); abrirCarrito(); } }]); } }; }
    function accionAgregarCombo(c) { return { texto: "Agregar " + c.nombre + " (" + pesos(precioCombo(c)) + ")", hacer: () => { agregar({ clave: "c-" + c.id, tipo: "combo", ref: c.id }); dice("Listo, agregue el " + esc(c.nombre) + " a tu carrito.", [{ texto: "Abrir carrito", hacer: () => { cerrar(); abrirCarrito(); } }]); } }; }
    function comboTexto(c) { const a = ahorroCombo(c); return "<strong>" + esc(c.nombre) + "</strong>: " + esc(nombresDe(c.servicios).join(", ")) + " por " + pesos(precioCombo(c)) + " al mes" + (a ? " (ahorras " + a + "%)" : "") + "."; }
    function faq(inicio) { const q = PREGUNTAS.find((x) => normal(x.p).indexOf(inicio) === 0); return q ? esc(q.r) : ""; }

    function infoPlataforma(s) {
      const combos = COMBOS.filter((c) => c.servicios.indexOf(s.id) > -1);
      const mejor = combos.slice().sort((a, b) => precioCombo(a) - precioCombo(b))[0]; // el combo mas economico que la incluye
      const acciones = [accionAgregarServicio(s)];
      if (avanceDe(s.id)) acciones.push({ texto: "Ver su avance", hacer: () => { cerrar(); mostrarPlataforma(s.id); } });
      if (mejor) acciones.push(accionAgregarCombo(mejor));
      dice("<strong>" + esc(s.nombre) + "</strong> (" + esc(s.categoria) + "): " + esc(s.plan) + " por <strong>" + pesos(s.precio) + " al mes</strong>. " + esc(s.detalle) +
        (mejor ? "<br>Tambien viene en el " + comboTexto(mejor) : ""), acciones);
      sugerir(["Combos con descuento", "Como pago?", "Cuanto tarda la activacion?", "Hablar con una persona"]);
    }

    const PALABRAS = { netflix: "netflix", hbo: "max", max: "max", vix: "vix", novela: "vix", paramount: "paramount", universal: "universal", "win sports": "winsports", winsports: "winsports", futbol: "winsports", directv: "go", "tv en vivo": "go", canales: "go", disney: "disney", pixar: "disney", marvel: "disney", "star wars": "disney", amazon: "prime", prime: "prime" };

    function responder(texto) {
      const t = normal(texto);
      const tiene = (...ps) => ps.some((p) => t.indexOf(p) > -1);

      if (tiene("contrasena", "clave", "password", "usuario y", "correo y", "tarjeta de credito", "numero de cuenta")) {
        dice("Por seguridad no recibo contrasenas, claves ni datos de tarjetas o cuentas. Este chat es automatico. La activacion se coordina directamente con una persona por WhatsApp.", [waPersona("Tengo una pregunta sobre la activacion.")]);
        return sugerir(MENU);
      }
      if (tiene("persona", "asesor", "humano", "whatsapp", "llamar", "hablar con")) {
        dice("Claro. Te atiende una persona por WhatsApp al " + esc(local.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")) + ".", [waPersona()]);
        return sugerir(MENU);
      }
      if (tiene("recomienda", "recomendacion", "no se cual", "cual me conviene", "ayudame a elegir", "que me sirve")) {
        dice("Te ayudo. Que es lo que mas ven en tu casa?");
        return sugerir(["Series y peliculas", "Novelas", "Futbol", "Para ninos", "De todo un poco"]);
      }
      if (tiene("series y peliculas", "peliculas")) {
        const c = COMBOS.find((x) => x.id === "combo-cine");
        dice("Para series y peliculas te sirve el " + (c ? comboTexto(c) : "plan de Netflix o HBO Max.") + " Si quieres solo una, HBO Max es la mas economica.", c ? [accionAgregarCombo(c), accionAgregarServicio(servicioPorId("max"))] : []);
        return sugerir(["Ver precios", "Que hay para ver?", "Como pago?"]);
      }
      if (tiene("ninos", "infantil")) {
        const c = COMBOS.find((x) => x.id === "combo-familia");
        const disney = servicioPorId("disney");
        dice("Para los ninos y la familia: " + (c ? comboTexto(c) : "") + " Paramount+" + (disney ? " y Disney+ (" + pesos(disney.precio) + " al mes) tienen" : " tiene") + " mucho contenido infantil.",
          (c ? [accionAgregarCombo(c)] : []).concat(disney ? [accionAgregarServicio(disney)] : [accionAgregarServicio(servicioPorId("paramount"))]));
        return sugerir(["Ver precios", "Como pago?", "Hablar con una persona"]);
      }
      if (tiene("todo un poco", "todas", "todo", "regalo", "regalar", "navidad")) {
        const c = COMBOS.find((x) => x.destacado) || COMBOS[COMBOS.length - 1];
        dice("Para tener de todo (o para regalar) el mejor es el " + comboTexto(c), [accionAgregarCombo(c)]);
        return sugerir(["Como pago?", "Cuanto tarda la activacion?", "Hablar con una persona"]);
      }
      if (tiene("novelas") && !tiene("vix")) {
        const c = COMBOS.find((x) => x.id === "combo-familia");
        dice("Para novelas, ViX Premium por " + pesos(servicioPorId("vix").precio) + " al mes. Y si tambien quieren series, el " + (c ? comboTexto(c) : ""), [accionAgregarServicio(servicioPorId("vix"))].concat(c ? [accionAgregarCombo(c)] : []));
        return sugerir(["Ver precios", "Como pago?"]);
      }
      for (const p in PALABRAS) {
        if (t.indexOf(p) > -1) { const s = servicioPorId(PALABRAS[p]); if (s) { if (p === "futbol") { const c = COMBOS.find((x) => x.id === "combo-futbolero"); dice("Para el futbol colombiano: Win Sports+ por " + pesos(s.precio) + " al mes." + (c ? " Con TV en vivo, el " + comboTexto(c) : ""), [accionAgregarServicio(s)].concat(c ? [accionAgregarCombo(c)] : [])); return sugerir(["Que hay para ver?", "Como pago?", "Hablar con una persona"]); } return infoPlataforma(s); } }
      }
      if (tiene("tarda", "demora", "activacion", "activar", "cuando")) { dice(faq("cuanto tarda")); return sugerir(MENU); }
      if (tiene("meses", "varios", "anual", "12")) { dice(faq("puedo pagar varios")); return sugerir(MENU); }
      if (tiene("armar", "propio", "mi combo")) { dice(faq("puedo armar"), [{ texto: "Armar mi combo", hacer: () => irA("arma") }]); return sugerir(MENU); }
      if (tiene("fijo", "suben", "cambia")) { dice(faq("los precios son")); return sugerir(MENU); }
      if (tiene("combo", "descuento", "ahorro", "ahorrar", "promo", "oferta")) {
        dice("Estos son los combos (precio por mes):<br>" + COMBOS.map(comboTexto).join("<br>") + "<br>Tambien puedes armar el tuyo: 5% con 2 servicios, 10% con 3 y 15% con 4 o mas.",
          COMBOS.filter((c) => c.destacado).map(accionAgregarCombo).concat([{ texto: "Armar mi combo", hacer: () => irA("arma") }]));
        return sugerir(["Que me recomiendas?", "Como pago?", "Hablar con una persona"]);
      }
      if (tiene("precio", "cuanto", "vale", "cuesta", "planes", "plataformas", "lista")) {
        dice("Precios por mes:<br>" + SERVICIOS.map((s) => esc(s.nombre) + ": " + pesos(s.precio)).join("<br>") + "<br>Toca una plataforma para ver el detalle.");
        return sugerir(SERVICIOS.map((s) => s.nombre).concat(["Combos con descuento"]));
      }
      if (tiene("pago", "pagar", "nequi", "daviplata", "transferencia", "efectivo", "qr")) {
        dice(faq("como pago"), [{ texto: "Abrir carrito", hacer: () => { cerrar(); abrirCarrito(); } }]);
        return sugerir(["Cuanto tarda la activacion?", "Puedo pagar varios meses?", "Hablar con una persona"]);
      }
      if (tiene("que estoy comprando", "que compro", "como funciona", "es legal", "confiable", "seguro")) { dice(faq("que estoy comprando") + " La pagina no pide datos bancarios: el pedido se envia por WhatsApp.", [waPersona("Tengo una duda antes de comprar.")]); return sugerir(MENU); }
      if (tiene("comprar", "pedido", "pedir", "como compro", "carrito")) {
        dice("Comprar es en 3 pasos: 1) agrega tu plan o combo al carrito, 2) elige cuantos meses y tu forma de pago, 3) envia el pedido por WhatsApp y te confirmamos el total.", [{ texto: "Abrir carrito", hacer: () => { cerrar(); abrirCarrito(); } }, { texto: "Ver planes", hacer: () => irA("planes") }]);
        return sugerir(["Como pago?", "Combos con descuento"]);
      }
      if (tiene("ver", "estreno", "serie", "tendencia", "partido", "pelicula")) {
        const lista = (typeof QUE_VER !== "undefined" && QUE_VER.plataformas) ? QUE_VER.plataformas.filter((p) => servicioPorId(p.id) && p.titulos && p.titulos.length) : [];
        dice("Lo destacado ahora:<br>" + lista.map((p) => esc(servicioPorId(p.id).nombre) + ": " + esc(p.titulos[0].t)).join("<br>"), [{ texto: "Ver todo en Que ver", hacer: () => irA("que-ver") }]);
        return sugerir(SERVICIOS.map((s) => s.nombre));
      }
      if (tiene("hola", "buenas", "buenos", "hey", "saludos")) { dice("Hola, que gusto. En que te ayudo hoy?"); return sugerir(MENU); }
      if (tiene("gracias")) { dice("Con gusto. Si necesitas algo mas, aqui estoy."); return sugerir(MENU); }
      dice("No entendi bien tu pregunta. Puedo ayudarte con precios, combos, pagos y que ver. Si prefieres, te atiende una persona por WhatsApp.", [waPersona(texto)]);
      sugerir(MENU);
    }

    function preguntar(texto) {
      texto = String(texto).trim().slice(0, 200);
      if (!texto) return;
      usuario(texto);
      opciones.innerHTML = "";
      const pensando = document.createElement("div");
      pensando.className = "robot-msg robot-msg--sumi robot-msg--pensando";
      pensando.innerHTML = "<span></span><span></span><span></span>";
      mensajes.appendChild(pensando);
      bajar();
      setTimeout(() => { pensando.remove(); responder(texto); }, 450);
    }

    function abrir() {
      chat.hidden = false;
      boton.setAttribute("aria-expanded", "true");
      boton.classList.add("robot-boton--abierto");
      globo.hidden = true;
      document.body.classList.add("robot-abierto");
      if (!empezado) {
        empezado = true;
        dice("Hola, soy <strong>Sumi</strong>, el asistente de " + esc(CONFIG.nombre) + ". Te ayudo a elegir tu plataforma, ahorrar con un combo y hacer tu pedido. Planes desde " + pesos(Math.min(...SERVICIOS.map((s) => s.precio))) + " al mes. En que te ayudo hoy?");
        sugerir(MENU);
      }
      setTimeout(() => campo.focus(), 50);
    }
    function cerrar() {
      if (chat.hidden) return;
      chat.hidden = true;
      boton.setAttribute("aria-expanded", "false");
      boton.classList.remove("robot-boton--abierto");
      document.body.classList.remove("robot-abierto");
    }
    boton.addEventListener("click", () => (chat.hidden ? abrir() : (cerrar(), boton.focus())));
    chat.querySelector(".robot-chat__cerrar").addEventListener("click", () => { cerrar(); boton.focus(); });
    chat.querySelector(".robot-chat__form").addEventListener("submit", (e) => { e.preventDefault(); preguntar(campo.value); campo.value = ""; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !chat.hidden) { cerrar(); boton.focus(); } });

    // Saludo corto una sola vez por visita.
    let visto = false;
    try { visto = sessionStorage.getItem("pss-sumi") === "1"; } catch (e) { /* sin almacenamiento */ }
    if (!visto) {
      setTimeout(() => {
        if (!chat.hidden) return;
        globo.hidden = false;
        try { sessionStorage.setItem("pss-sumi", "1"); } catch (e) { /* nada */ }
        setTimeout(() => { globo.hidden = true; }, 7000);
      }, 6000);
    }
  })();

  pintarArma();
  pintarCarrito();
  pintarNequi();
})();
