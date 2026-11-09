export const normalize = text => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export function initials(name) {
  const words = name.replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/).filter(w => w.length > 2 || /^\p{Lu}/u.test(w));
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map(w => w[0]).join("").toUpperCase() || "?";
}

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
