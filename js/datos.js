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
  // "video" con este nombre. Si el archivo no existe se ve el fondo verde.
  // credito = texto con el autor del video (dejar "" si es propio).
  videoFondo: {
    archivo: "video/fondo-boyaca.mp4",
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
  // Musica de fondo. Los navegadores no dejan sonar musica sola al abrir
  // la pagina: empieza cuando el visitante toca la pantalla por primera vez.
  // El boton redondo de abajo a la izquierda la pausa o la vuelve a poner.
  // archivo = "" para quitar la musica.
  musica: {
    archivo: "audio/musica-fondo.mp3",
    volumen: 0.3,          // de 0 (mudo) a 1 (maximo)
    empezarAlTocar: true   // false = solo suena si tocan el boton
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
    // PENDIENTE: confirmar con el dueno si "Hot" es un paquete aparte.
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
    precio: 25000, // precio por mes del combo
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
