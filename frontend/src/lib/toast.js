export const TOAST_EVENT = "bv-toast";

export function toast(message) {
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }));
}

export const toastError = error => toast(error.message || "Algo ha fallado. Inténtalo de nuevo");
