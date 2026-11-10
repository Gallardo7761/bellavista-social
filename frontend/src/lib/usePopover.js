import { useEffect, useRef, useState } from "react";

export function usePopover() {
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(e) {
      if (!panel.current?.contains(e.target) && !button.current?.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return {
    open,
    show: () => setOpen(true),
    hide: () => setOpen(false),
    toggle: () => setOpen(o => !o),
    close() {
      setOpen(false);
      button.current?.focus();
    },
    button,
    panel,
  };
}
