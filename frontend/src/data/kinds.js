export const KINDS = {
  vecinal: { icon: "comment", color: "var(--c-vecino)" },
  incidencia: { tag: "Problema en la calle", icon: "alert", color: "var(--c-incidencia)" },
  propuesta: { tag: "Propuesta", icon: "lightbulb", color: "var(--c-propuesta)" },
  perdido: { tag: "Perdido o encontrado", icon: "paw", color: "var(--c-perdido)" },
  oferta: { tag: "Comercio del barrio", icon: "shop", color: "var(--c-comercio)" },
};

export const COMPOSE_KINDS = [
  { value: "vecinal", title: "Contar algo", hint: "Una noticia, una pregunta, un aviso entre vecinos" },
  { value: "incidencia", title: "Problema en la calle", hint: "Farolas, basura, baches… Que lo vean los vecinos y se sepa cuándo se arregla" },
  { value: "propuesta", title: "Proponer una mejora", hint: "Una idea para el barrio que otros vecinos pueden apoyar" },
  { value: "perdido", title: "Perdido o encontrado", hint: "Mascotas, llaves, carteras…" },
  { value: "oferta", title: "Promoción", hint: "Ofertas y novedades de tu bar o comercio", onlyFor: ["bar", "comercio"] },
];

export const STATUSES = [
  { value: "pendiente", label: "Pendiente", action: "Marcar como pendiente" },
  { value: "en-curso", label: "En arreglo", action: "Marcar como en arreglo" },
  { value: "resuelto", label: "Resuelto", action: "Marcar como resuelto" },
];

export const MAX_TEXT = 2000;
export const MAX_COMMENT = 150;
export const MAX_NAME = 40;
