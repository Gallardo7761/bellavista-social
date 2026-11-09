export const LAYERS = {
  publico: { label: "Servicios públicos", color: "#1D5FBF", icon: "building" },
  cultura: { label: "Cultura y asociaciones", color: "#7A3FB0", icon: "people" },
  comercio: { label: "Comercios y bares", color: "#C2410C", icon: "shop" },
  verde: { label: "Parques", color: "#2E7D32", icon: "tree" },
};

export const PLACES = [
  { id: "civico", layer: "publico", name: "Centro Cívico Bellavista", lat: 37.3246714, lng: -5.9661308, address: "Calle Roque Barcia" },
  { id: "estacion", layer: "publico", name: "Estación de Cercanías Bellavista", lat: 37.3215196, lng: -5.9642315, address: "Avenida de Jerez", desc: "Línea C-1 de Cercanías." },
  { id: "ies", layer: "publico", name: "IES Bellavista", lat: 37.3147664, lng: -5.9707877, address: "Ctra. de la Isla" },
  { id: "deportivo", layer: "publico", name: "Centro Deportivo Bellavista", lat: 37.3224445, lng: -5.9726881, address: "Calle Ángel Camacho Baños" },
  { id: "parroquia", layer: "cultura", name: "Parroquia del Sagrado Corazón de Jesús", lat: 37.3245783, lng: -5.9675257, address: "Calle Altares", desc: "Sede de la Hermandad del Dulce Nombre." },
  { id: "fragua", layer: "cultura", name: "Peña Flamenca La Fragua", lat: 37.3244396, lng: -5.9700569 },
  { id: "abastos", layer: "comercio", name: "Mercado de Bellavista", lat: 37.3213983, lng: -5.9677288, address: "Calle Miguel Ángel", desc: "Plaza de abastos. Centro de la Velá en septiembre." },
  { id: "venta", layer: "comercio", name: "Venta Antequera", lat: 37.3281214, lng: -5.9678531, address: "Calle Mallorca" },
  { id: "centenario", layer: "verde", name: "Parque Centenario", lat: 37.3286669, lng: -5.9680401, desc: "Inaugurado en 2025 junto a la Venta Antequera. Ubicación aproximada." },
  { id: "cuarto", layer: "verde", name: "Cortijo de Cuarto", lat: 37.3232806, lng: -5.9760039, desc: "Espacio verde. Aquí culmina la Romería de Valme." },
];

export const MAP_CENTER = [37.3232, -5.9685];

export const placeById = Object.fromEntries(PLACES.map(p => [p.id, p]));
