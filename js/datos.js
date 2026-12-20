/* =========================================================
   PAQUETES STREAMING SUMERCED - DATOS EDITABLES
   Aqui se cambian precios, planes, combos y el numero de WhatsApp.
   No hace falta tocar index.html ni app.js.
   ========================================================= */

const CONFIG = {
  nombre: "Paquetes Streaming Sumerced",
  // Numero de WhatsApp que recibe los pedidos (sin espacios ni +).
  // 57 = indicativo de Colombia. CAMBIAR si el numero es otro.
  whatsapp: "573136781332",
  moneda: "COP",
  // true = muestra el aviso "precios de referencia" en la pagina.
  // Pasar a false cuando los precios ya sean los reales.
  preciosDeEjemplo: false,
  // Descuento del "Arma tu combo" segun cuantos servicios elija el cliente.
  // { minimo de servicios: porcentaje de descuento }
  descuentosCombo: { 2: 5, 3: 10, 4: 15 },
  // Opciones de duracion que el cliente puede elegir en el carrito.
  meses: [1, 3, 6, 12],
  // Video de fondo de la portada. Guardar el archivo .mp4 en la carpeta
  // "video" y poner aqui su ruta, por ejemplo "video/fondo-boyaca.mp4".
  // Dejar "" mientras no exista el archivo: si se pone una ruta que no
  // existe, la pagina da un error de carga cada vez que alguien la abre.
  // credito = texto con el autor del video (dejar "" si es propio).
  videoFondo: {
    archivo: "",
    credito: ""
  },
  // Formas de pago que se ofrecen (solo texto; el pago se acuerda por WhatsApp).
  // Pago por Nequi: numero que recibe el pago.
  // titular = nombre que ve el cliente al enviar (opcional, ayuda a dar confianza).
  // enlace = si la app de Nequi le da un enlace de cobro, pegarlo aqui
  //          y aparece el boton "Pagar con Nequi". Dejar "" si no tiene.
  nequi: {
    numero: "3136781332",
    titular: "",
    enlace: "",
    // qr = imagen del codigo QR de Nequi para cobrar. Guardar la imagen
    //      en la carpeta "img" con este nombre. Si no existe, no se muestra.
    qr: "img/qr-nequi.png"
  },
  formasDePago: ["Nequi", "Daviplata", "Transferencia bancaria", "Efectivo / punto de pago"],
  // Franja de promocion arriba de la pagina. Se oculta sola despues de "hasta"
  // (fecha AAAA-MM-DD). plataforma = id del servicio que abre el boton.
  promo: {
    activa: true,
    texto: "Final de la Liga BetPlay: mirala en vivo con Win Sports+ por $20.000 al mes",
    boton: "Ver Win Sports+",
    plataforma: "winsports",
    hasta: "2026-12-17"
  },
  // Enlace que se comparte con el boton "Recomendar por WhatsApp".
  // Netlify tiene las publicaciones en pausa (se acabaron los creditos del mes),
  // por eso se comparte el enlace de GitHub Pages, que se actualiza solo.
  enlacePagina: "https://sanvan1224-ctrl.github.io/paquetes-streaming-sumerced/",
  // Musica de fondo. Los navegadores no dejan sonar musica sola al abrir
  // la pagina: empieza cuando el visitante toca la pantalla por primera vez.
  // El boton redondo de abajo a la izquierda la pausa o la vuelve a poner.
  // archivo = "" para quitar la musica.
  musica: {
    archivo: "audio/musica-fondo.mp3",
    volumen: 0.3,          // de 0 (mudo) a 1 (maximo)
    empezarAlTocar: false  // true = suena al primer toque en la pagina; false = solo con el boton
  },
  // Tema de Navidad: colores, luces, nieve y fotos navidenas.
  // Pasar activa a false en enero para volver al diseno normal.
  navidad: {
    activa: true,
    etiqueta: "Especial de Navidad",
    mensaje: "Esta Navidad regala entretenimiento: elige un plan o combo para tu familia.",
    fotoPortada: "1652363038933-8589f5bb8249", // foto de Unsplash (licencia libre)
    textoFotoPortada: "Pareja con gorro navideno abriendo regalos frente al televisor y el arbol de Navidad",
    // Imagen de fondo de la portada (alumbrado navideno del Puente de Boyaca).
    // Dejar "" para usar el fondo animado.
    fondoPortada: "img/fondo-navidad-boyaca.webp",
    despedida: "Felices fiestas te desea Paquetes Streaming Sumerced"
  }
};

/* ---------------------------------------------------------
   FOTOS: cada plan tiene "foto" = codigo de una foto de Unsplash
   (unsplash.com, licencia libre, uso comercial permitido).
   Para cambiarla: abrir la foto en Unsplash, clic derecho en la imagen,
   "Copiar direccion de imagen" y pegar aqui la parte que va despues de
   "photo-" y antes del "?". Ejemplo: 1555041469-10ba46e6c62e
   No usar logos, portadas ni imagenes de series o peliculas.
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   SERVICIOS INDIVIDUALES
   precio = valor por mes en pesos colombianos.
   --------------------------------------------------------- */
const SERVICIOS = [
  {
    id: "netflix",
    foto: "1555041469-10ba46e6c62e", // foto de Unsplash (licencia libre)
    nombre: "Netflix",
    plan: "Plan Estandar",
    precio: 15000,
    categoria: "Series y peliculas",
    detalle: "Series, peliculas y documentales. Activacion de la suscripcion mensual."
  },
  {
    id: "max",
    foto: "1688678004647-945d5aaf91c1", // foto de Unsplash (licencia libre)
    nombre: "HBO Max",
    plan: "Plan Basico",
    precio: 10000,
    categoria: "Series y peliculas",
    detalle: "Series originales, cine y franquicias. Suscripcion mensual."
  },
  {
    id: "vix",
    foto: "1758686254368-f74ae4ee660c", // foto de Unsplash (licencia libre)
    nombre: "ViX Premium",
    plan: "Plan mensual",
    precio: 10000,
    categoria: "Novelas y deportes",
    detalle: "Novelas, series en espanol y eventos deportivos."
  },
  {
    id: "paramount",
    foto: "1736721757034-65e34d8adea7", // foto de Unsplash (licencia libre)
    nombre: "Paramount+",
    plan: "Plan mensual",
    precio: 10000,
    categoria: "Series y peliculas",
    detalle: "Peliculas de estreno, series y contenido infantil."
  },
  {
    id: "universal",
    foto: "1758524941506-ecc1685336c7", // foto de Unsplash (licencia libre)
    nombre: "Universal+",
    plan: "Plan mensual",
    precio: 10000,
    categoria: "Series y peliculas",
    detalle: "Canales y series de entretenimiento en vivo y a la carta."
  },
  {
    id: "winsports",
    foto: "1629217855633-79a6925d6c47", // foto de Unsplash (licencia libre)
    // "Hot" es un paquete aparte y no se muestra en esta pagina (se atiende por WhatsApp).
    nombre: "Win Sports+",
    plan: "Plan mensual",
    precio: 20000,
    categoria: "Deportes",
    detalle: "Futbol colombiano en vivo: Liga, Torneo y Copa."
  },
  {
    id: "go",
    foto: "1478802848783-2ed6e96a0462", // foto de Unsplash (licencia libre)
    nombre: "DIRECTV GO",
    plan: "Plan basico",
    precio: 45000,
    categoria: "TV en vivo",
    detalle: "Canales de television en vivo por internet."
  },
  {
    id: "prime",
    nombre: "Prime Video",
    plan: "Plan mensual",
    precio: 15000,
    categoria: "Series y peliculas",
    detalle: "Series y peliculas de Amazon, originales y estrenos. Suscripcion mensual."
  },
  {
    id: "disney",
    nombre: "Disney+",
    plan: "Plan mensual",
    precio: 10000,
    categoria: "Series y peliculas",
    detalle: "Series, peliculas y contenido de Disney, Pixar, Marvel y Star Wars. Suscripcion mensual."
  }
];

/* ---------------------------------------------------------
   COMBOS ARMADOS
   servicios = lista de ids de arriba.
   precio = valor por mes del combo. El ahorro se calcula solo
   comparando con la suma de los precios individuales.
   --------------------------------------------------------- */
const COMBOS = [
  {
    id: "combo-cine",
    foto: "1561722798-9a732d141027", // foto de Unsplash (licencia libre)
    fotoNavidad: "1640159750488-051fa6815bd4", // foto navidena (Unsplash)
    nombre: "Combo Cine",
    servicios: ["netflix", "max"],
    precio: 23000, // precio por mes del combo
    detalle: "Las dos plataformas de series y peliculas mas pedidas."
  },
  {
    id: "combo-familia",
    foto: "1665827491450-c6f329f2285c", // foto de Unsplash (licencia libre)
    fotoNavidad: "1672172363390-b47102199dc5", // foto navidena (Unsplash)
    nombre: "Combo Familia",
    servicios: ["netflix", "vix", "paramount"],
    precio: 32000, // precio por mes del combo
    detalle: "Novelas, cine e infantiles para toda la casa."
  },
  {
    id: "combo-futbolero",
    foto: "1772724317636-d876f3986b7e", // foto de Unsplash (licencia libre)
    nombre: "Combo Futbolero",
    servicios: ["winsports", "go"],
    precio: 40000, // precio por mes del combo
    detalle: "Futbol colombiano y canales en vivo."
  },
  {
    id: "combo-entretenimiento",
    foto: "1707063017149-a3cd268776c4", // foto de Unsplash (licencia libre)
    fotoNavidad: "1638653279727-9d78beb11a2b", // foto navidena (Unsplash)
    nombre: "Combo Entretenimiento",
    servicios: ["max", "paramount", "universal"],
    precio: 27000, // precio por mes del combo
    detalle: "Tres catalogos de series y cine en un solo pago."
  },
  {
    id: "combo-total",
    foto: "1758525862375-7bdcf3186d64", // foto de Unsplash (licencia libre)
    fotoNavidad: "1794208248379-bb25665e5b47", // foto navidena (Unsplash)
    nombre: "Combo Total Sumerced",
    servicios: ["netflix", "max", "vix", "paramount", "universal", "winsports", "go"],
    precio: 85000, // precio por mes del combo
    destacado: true,
    detalle: "Todos los servicios del catalogo con el mayor ahorro."
  }
];

/* ---------------------------------------------------------
   TENDENCIAS (fila numerada 1, 2, 3... arriba del catalogo)
   Poner aqui los ids de planes o combos en el orden en que mas
   se venden. Se muestran con numero grande y boton para agregar.
   --------------------------------------------------------- */
const TENDENCIAS = {
  titulo: "Tendencias esta temporada",
  ids: ["combo-total", "combo-familia", "netflix", "combo-futbolero", "max", "combo-cine", "winsports", "vix"]
};

/* ---------------------------------------------------------
   QUE VER EN CADA PLATAFORMA (pestanas, una por servicio)
   Actualizar cada semana: cambiar "actualizado" y los titulos.
   Solo texto: no poner posteres, logos ni imagenes de las series.
   t = titulo, n = nota corta (fecha, temporada...). n es opcional.
   --------------------------------------------------------- */
/* avance = trailer oficial en YouTube (id del video, canal oficial de la plataforma).
   Se abre solo cuando el visitante toca "Ver avance". Sin avance, no sale el boton. */
const QUE_VER = {
  actualizado: "15 de diciembre de 2026",
  plataformas: [
    { id: "netflix", etiqueta: "Lo mas visto en Colombia (30 nov a 6 dic)", avance: { t: "En diciembre llegaban las brisas", youtube: "phkCRm6Vtvs" }, titulos: [
      { t: "En diciembre llegaban las brisas", n: "serie colombiana" }, { t: "Trinity", n: "serie" },
      { t: "El cuerpo", n: "serie" }, { t: "Palacio", n: "miniserie" },
      { t: "Quasimodo, el alma de Paris", n: "pelicula" }, { t: "Rio 2", n: "pelicula" },
      { t: "Los 12 desafios navidenos de Salish", n: "serie navidena" } ] },
    { id: "max", etiqueta: "Estrenos y tendencias de diciembre", avance: { t: "Harry Potter y la Piedra Filosofal", youtube: "H2Gf5fWQw2s" }, titulos: [
      { t: "Harry Potter, la nueva serie", n: "desde el 25 de diciembre" },
      { t: "Los juegos del hambre", n: "saga, este mes (por confirmar)" },
      { t: "Cormoran Strike: La tumba veloz", n: "por confirmar" },
      { t: "Eduardo Manostijeras", n: "pelicula, por confirmar" },
      { t: "Mother Mary", n: "por confirmar" } ] },
    { id: "vix", etiqueta: "Estrenos de diciembre", avance: { t: "El sabor de la Navidad", youtube: "eUFT1rKaCFg" }, titulos: [
      { t: "#LordAguinaldo: Cancelado en Navidad" },
      { t: "Me enamore de la ninera de mi hijo", n: "micronovela, 3 de diciembre" },
      { t: "Amor Artificial?", n: "micronovela, 8 de diciembre" },
      { t: "Mi madre es una diva y la odio", n: "micronovela, 29 de diciembre" } ] },
    { id: "paramount", etiqueta: "Estrenos de diciembre", avance: { t: "Frisco King", youtube: "PDCvF486zn8" }, titulos: [
      { t: "Frisco King", n: "nueva serie, 18 de diciembre" },
      { t: "Tulsa King", n: "final de temporada 4, 18 de diciembre" },
      { t: "Juan Gabriel: Mi primer Bellas Artes", n: "pelicula, 16 de diciembre" },
      { t: "Padre no hay mas que uno 4: Campanas de boda", n: "pelicula, 20 de diciembre" },
      { t: "PAW Patrol: La Dino Pelicula", n: "pelicula, 30 de diciembre" },
      { t: "Garfield", n: "serie, 11 de diciembre" } ] },
    { id: "universal", etiqueta: "Estrenos de diciembre", avance: { t: "Ted, la serie", youtube: "eqQURevO1Bw" }, titulos: [
      { t: "Kill Jackie", n: "con Catherine Zeta-Jones (por confirmar)" },
      { t: "War of the Kingdoms", n: "miniserie europea, 14 de diciembre (por confirmar)" },
      { t: "Ted, la serie animada", n: "por confirmar" },
      { t: "The Rainmaker", n: "temporada 2 (por confirmar)" },
      { t: "Colin From Accounts", n: "temporada 3" },
      { t: "Saturday Night Live", n: "temporada 52" } ] },
    { id: "winsports", etiqueta: "Futbol en vivo", titulos: [
      { t: "Copa BetPlay: America de Cali vs. Once Caldas (ida)", n: "15 de diciembre, 7:30 p.m." },
      { t: "Liga BetPlay: Atletico Bucaramanga vs. Santa Fe (vuelta)", n: "16 de diciembre" },
      { t: "Copa BetPlay: Once Caldas vs. America (vuelta)", n: "19 de diciembre, 6:00 p.m." },
      { t: "Todos los partidos de la Liga y la Copa BetPlay" } ] },
    { id: "go", etiqueta: "TV en vivo", titulos: [
      { t: "Deportes", n: "ESPN, TNT Sports y Fox Sports segun el plan" },
      { t: "Canales nacionales", n: "Caracol, RCN y Canal 1" },
      { t: "Noticias", n: "CNN en Espanol y NTN24" },
      { t: "Infantiles", n: "Cartoon Network, Discovery Kids y Nickelodeon" } ] }
  ]
};

/* ---------------------------------------------------------
   MOTIVOS PARA COMPRAR (tarjetas debajo de las tendencias)
   icono = uno de: whatsapp, qr, descuento, ayuda
   --------------------------------------------------------- */
const MOTIVOS = [
  { icono: "whatsapp", titulo: "Pides en minutos", texto: "Eliges tu plan, el pedido sale escrito y lo envias por WhatsApp. Sin registros ni contrasenas." },
  { icono: "qr", titulo: "Pagas facil", texto: "Escanea el QR de Nequi o paga por Daviplata o transferencia. Nada de tarjetas en la pagina." },
  { icono: "descuento", titulo: "Ahorras con combos", texto: "Junta dos o mas servicios y el descuento se aplica solo. Mira el ahorro antes de pedir." },
  { icono: "ayuda", titulo: "Te acompanamos", texto: "Te ayudamos con la activacion y resolvemos tus dudas por WhatsApp." }
];

/* ---------------------------------------------------------
   PREGUNTAS FRECUENTES
   --------------------------------------------------------- */
const PREGUNTAS = [
  {
    p: "Que estoy comprando?",
    r: "Una suscripcion o plan del servicio que elijas, por el tiempo que elijas. Te ayudamos con la compra y la activacion a tu nombre."
  },
  {
    p: "Como pago?",
    r: "Cuando envias el pedido por WhatsApp te confirmamos el total y te confirmamos el pago. Por Nequi puedes enviar al 313 678 1332 y mandarnos el comprobante por WhatsApp. Tambien recibimos Daviplata, transferencia o punto de pago. Esta pagina no pide ni guarda datos de tarjetas o cuentas bancarias."
  },
  {
    p: "Cuanto tarda la activacion?",
    r: "Normalmente el mismo dia, despues de confirmar el pago. Te avisamos por WhatsApp cuando quede activo."
  },
  {
    p: "Puedo armar mi propio combo?",
    r: "Si. En la seccion Arma tu combo eliges dos o mas servicios y el descuento se aplica solo: 5% con 2, 10% con 3 y 15% con 4 o mas."
  },
  {
    p: "Puedo pagar varios meses?",
    r: "Si. En el carrito eliges 1, 3, 6 o 12 meses para cada plan o combo."
  },
  {
    p: "Los precios son fijos?",
    r: "Los precios pueden cambiar segun las tarifas oficiales de cada plataforma. El valor final se confirma por WhatsApp antes de pagar."
  }
];
