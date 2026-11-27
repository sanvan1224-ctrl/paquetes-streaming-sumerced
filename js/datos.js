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
  preciosDeEjemplo: true,
  // Descuento del "Arma tu combo" segun cuantos servicios elija el cliente.
  // { minimo de servicios: porcentaje de descuento }
  descuentosCombo: { 2: 5, 3: 10, 4: 15 },
  // Opciones de duracion que el cliente puede elegir en el carrito.
  meses: [1, 3, 6, 12],
  // Video de fondo de la portada. Guardar el archivo .mp4 en la carpeta
  // "video" con este nombre. Si el archivo no existe se ve el fondo verde.
  // credito = texto con el autor del video (dejar "" si es propio).
  videoFondo: {
    archivo: "video/fondo-boyaca.mp4",
    credito: ""
  },
  // Formas de pago que se ofrecen (solo texto; el pago se acuerda por WhatsApp).
  formasDePago: ["Nequi", "Daviplata", "Transferencia bancaria", "Efectivo / punto de pago"]
};

/* ---------------------------------------------------------
   SERVICIOS INDIVIDUALES
   precio = valor por mes en pesos colombianos.
   TODOS LOS PRECIOS SON DE EJEMPLO: CAMBIAR POR LOS REALES.
   --------------------------------------------------------- */
const SERVICIOS = [
  {
    id: "netflix",
    nombre: "Netflix",
    plan: "Plan Estandar",
    precio: 26900, // PRECIO DE EJEMPLO
    categoria: "Series y peliculas",
    detalle: "Series, peliculas y documentales. Activacion de la suscripcion mensual."
  },
  {
    id: "max",
    nombre: "HBO Max",
    plan: "Plan Basico",
    precio: 23900, // PRECIO DE EJEMPLO
    categoria: "Series y peliculas",
    detalle: "Series originales, cine y franquicias. Suscripcion mensual."
  },
  {
    id: "vix",
    nombre: "ViX Premium",
    plan: "Plan mensual",
    precio: 14900, // PRECIO DE EJEMPLO
    categoria: "Novelas y deportes",
    detalle: "Novelas, series en espanol y eventos deportivos."
  },
  {
    id: "paramount",
    nombre: "Paramount+",
    plan: "Plan mensual",
    precio: 15900, // PRECIO DE EJEMPLO
    categoria: "Series y peliculas",
    detalle: "Peliculas de estreno, series y contenido infantil."
  },
  {
    id: "universal",
    nombre: "Universal+",
    plan: "Plan mensual",
    precio: 14900, // PRECIO DE EJEMPLO
    categoria: "Series y peliculas",
    detalle: "Canales y series de entretenimiento en vivo y a la carta."
  },
  {
    id: "winsports",
    // PENDIENTE: confirmar con el dueno si "Hot" es un paquete aparte.
    nombre: "Win Sports+",
    plan: "Plan mensual",
    precio: 39900, // PRECIO DE EJEMPLO
    categoria: "Deportes",
    detalle: "Futbol colombiano en vivo: Liga, Torneo y Copa."
  },
  {
    id: "go",
    nombre: "DIRECTV GO",
    plan: "Plan basico",
    precio: 49900, // PRECIO DE EJEMPLO
    categoria: "TV en vivo",
    detalle: "Canales de television en vivo por internet."
  }
];

/* ---------------------------------------------------------
   COMBOS ARMADOS
   servicios = lista de ids de arriba.
   descuento = porcentaje que se resta a la suma de los precios.
   --------------------------------------------------------- */
const COMBOS = [
  {
    id: "combo-cine",
    nombre: "Combo Cine",
    servicios: ["netflix", "max"],
    descuento: 10,
    detalle: "Las dos plataformas de series y peliculas mas pedidas."
  },
  {
    id: "combo-familia",
    nombre: "Combo Familia",
    servicios: ["netflix", "vix", "paramount"],
    descuento: 12,
    detalle: "Novelas, cine e infantiles para toda la casa."
  },
  {
    id: "combo-futbolero",
    nombre: "Combo Futbolero",
    servicios: ["winsports", "go"],
    descuento: 10,
    detalle: "Futbol colombiano y canales en vivo."
  },
  {
    id: "combo-entretenimiento",
    nombre: "Combo Entretenimiento",
    servicios: ["max", "paramount", "universal"],
    descuento: 12,
    detalle: "Tres catalogos de series y cine en un solo pago."
  },
  {
    id: "combo-total",
    nombre: "Combo Total Sumerced",
    servicios: ["netflix", "max", "vix", "paramount", "universal", "winsports", "go"],
    descuento: 20,
    destacado: true,
    detalle: "Todos los servicios del catalogo con el mayor descuento."
  }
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
    r: "Cuando envias el pedido por WhatsApp te confirmamos el total y te damos los datos de pago (Nequi, Daviplata, transferencia o punto de pago). Esta pagina no pide ni guarda datos de tarjetas o cuentas bancarias."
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
