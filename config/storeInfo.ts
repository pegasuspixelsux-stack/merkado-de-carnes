// The single source of truth for business details. The About section and the footer both read
// from here, so update the hours, a link or the story in one place.
//
// PLACEHOLDERS: the hours and social links below are sample values. Replace them with the real
// business details. The WhatsApp number for orders is set in the admin Pedidos tab.

export interface HoursRow {
  days: string;
  times: string;
}

export const storeInfo = {
  name: "Merkado de Carnes",
  summary:
    "Merkado de Carnes — Tu boutique de carnes de confianza. Cortes seleccionados, achuras de primera y packs parrilleros directos a tu puerta.",
  copyrightYear: 2026,

  region: "Maldonado & Punta del Este, Uruguay",

  // Shown in the "Ubicación" section with a map. PLACEHOLDER: set `address` to the shop's street
  // address. While it is empty the map centres on `mapQuery` and no street line is shown.
  location: {
    address: "",
    mapQuery: "Punta del Este, Maldonado, Uruguay",
    note: "Retirá tu pedido en el local o pedí envío a domicilio en Maldonado y Punta del Este.",
  },

  // Contact details shown in "Ubicación". The phone falls back to the WhatsApp number from the
  // admin Ajustes when empty. DEMO VALUE: replace the email before going live.
  contact: {
    phone: "",
    email: "contacto@ejemplo.com",
  },

  // Google rating shown under the hero buttons on tablet and desktop (hidden while rating is 0).
  // DEMO VALUE for the MVP: replace with the real rating, review count and reviews link from the
  // Google Business profile before going live.
  googleReviews: {
    rating: 5, // demo
    count: 0, // number of reviews
    url: "", // link to the Google reviews
  },

  // Homepage ("Inicio") content. The hero's title and photos come from the admin Hero tab.
  home: {
    pageTitle: "Mercado de Carnes",
    heroEyebrow: "Esta semana",
  },

  // Shared text for the collapsible sections in every product's detail sheet. Edit freely.
  productInfo: {
    shipping:
      "Retirá en el local o pedí envío a domicilio en Maldonado y Punta del Este. Coordinamos el horario de entrega por WhatsApp al confirmar tu pedido.",
    storage:
      "Envasado al vacío. Conservá en la heladera entre 0 °C y 4 °C y consumí dentro de los días indicados en la etiqueta, o congelá para guardarlo más tiempo. Descongelá siempre en la heladera.",
  },

  // Frequently asked questions, shown as a collapsible list. Edit, add or remove freely.
  faq: [
    {
      q: "¿Cómo hago un pedido?",
      a: "Elegí tus productos en el menú, agregalos al pedido y envialo por WhatsApp. Te confirmamos disponibilidad y el total enseguida.",
    },
    {
      q: "¿Puedo pedir medio kilo o cantidades a medida?",
      a: "Sí. Podés elegir cantidades en medias unidades y dejar instrucciones especiales de corte, espesor o punto en cada producto.",
    },
    {
      q: "¿Hacen envíos a domicilio?",
      a: "Sí, enviamos en Maldonado y Punta del Este. También podés retirar tu pedido en el local.",
    },
    {
      q: "¿Cómo llega la carne?",
      a: "Envasada al vacío y en bolsas térmicas, para mantener la cadena de frío hasta tu puerta.",
    },
    {
      q: "¿Cuáles son los medios de pago?",
      a: "Coordinamos el pago al confirmar tu pedido por WhatsApp.",
    },
  ],
  contactNote: "Atención al cliente y pedidos por WhatsApp.",

  hours: [
    { days: "Martes a domingo", times: "11:30 a 15:30 y 19:00 a 23:00" },
    { days: "Lunes", times: "Cerrado" },
  ] satisfies HoursRow[],
  pickup: true,
  delivery: true,

  // Social profiles. These point at each network's home page until you add your own handles.
  social: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
  },

  about: {
    headline: "Tradición Familiar en Cada Corte",
    subheadline: "Más de 30 años seleccionando la mejor carne para la mesa uruguaya.",
    body: "Merkado Carnes nació como una carnicería boutique de barrio, impulsada por la pasión de nuestra familia por el buen asado y el respeto por el oficio tradicional. Seleccionamos cuidadosamente los mejores cortes de vacuno, cerdo y ave de productores locales, garantizando frescura, maduración óptima y un sabor inconfundible. Hoy combinamos el saber artesanal de toda la vida con la comodidad digital para que recibas en tu hogar la calidad que nos caracteriza.",
    highlights: [
      { title: "Cortes de Selección", text: "Ganadería local seleccionada y trazabilidad garantizada." },
      { title: "Desposte Artesanal", text: "Atención personalizada y cortes a medida para tu parrilla o cocina." },
      { title: "Envío y Cadena de Frío", text: "Empaquetado al vacío en bolsas térmicas para máxima frescura." },
    ],
    // Photos from Unsplash (Unsplash License).
    imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop",
    imageAlt: "Preparación artesanal de carne sobre una tabla de madera",
    secondaryImageUrl: "https://images.unsplash.com/photo-1558030006-450675393462?q=80&w=800&auto=format&fit=crop",
    secondaryImageAlt: "Cortes listos para la parrilla tradicional",
  },
} as const;
