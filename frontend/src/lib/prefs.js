import { useSyncExternalStore } from "react";

const root = document.documentElement;
const darkQuery = matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set();
const THEME_COLORS = { light: "#F0F2F5", dark: "#18191A" };

function saved(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
}

const snapshot = () => `${root.dataset.theme}|${root.dataset.size === "large" ? "large" : "normal"}`;

function emit() {
  document.querySelector('meta[name="theme-color"]').content = THEME_COLORS[root.dataset.theme];
  listeners.forEach(l => l());
}

darkQuery.addEventListener("change", e => {
  if (saved("bv-theme")) return;
  root.dataset.theme = e.matches ? "dark" : "light";
  emit();
});
emit();

function subscribe(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function usePrefs() {
  const [theme, size] = useSyncExternalStore(subscribe, snapshot).split("|");
  return {
    dark: theme === "dark",
    large: size === "large",
    toggleTheme() {
      root.dataset.theme = theme === "dark" ? "light" : "dark";
      store("bv-theme", root.dataset.theme);
      emit();
    },
    toggleSize() {
      root.dataset.size = size === "large" ? "normal" : "large";
      store("bv-size", root.dataset.size);
      emit();
    },
  };
}
