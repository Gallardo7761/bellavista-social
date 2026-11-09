export const KINDS = {
  vecinal: { icon: "comment", color: "var(--c-vecino)" },
  aviso: { tag: "Aviso oficial del Distrito", icon: "megaphone", color: "var(--c-distrito)" },
  incidencia: { tag: "Problema en la calle", icon: "alert", color: "var(--c-incidencia)" },
  propuesta: { tag: "Propuesta", icon: "lightbulb", color: "var(--c-propuesta)" },
  perdido: { tag: "Perdido o encontrado", icon: "paw", color: "var(--c-perdido)" },
  oferta: { tag: "Comercio del barrio", icon: "shop", color: "var(--c-comercio)" },
};

export const COMPOSE_KINDS = [
  { value: "vecinal", title: "Contar algo", hint: "Una noticia, una pregunta, un aviso entre vecinos" },
  { value: "incidencia", title: "Problema en la calle", hint: "Farolas, basura, baches… Le llega al Distrito" },
  { value: "propuesta", title: "Proponer una mejora", hint: "Con 300 apoyos llega a la Junta Municipal" },
  { value: "perdido", title: "Perdido o encontrado", hint: "Mascotas, llaves, carteras…" },
];

export const STATUSES = [
  { value: "recibido", label: "Recibido" },
  { value: "en-curso", label: "En curso" },
  { value: "resuelto", label: "Resuelto" },
];

export const SUPPORT_GOAL = 300;
export const MAX_TEXT = 1000;
export const MAX_NAME = 40;
