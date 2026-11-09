import { useEffect, useState } from "react";
import { TOAST_EVENT } from "@/lib/toast.js";
import "./Toast.css";

export default function Toast() {
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    let timer;
    const onToast = e => {
      setMsg(e.detail);
      setShow(true);
      clearTimeout(timer);
      timer = setTimeout(() => setShow(false), 3200);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      clearTimeout(timer);
    };
  }, []);

  return <div className={`toast ${show ? "show" : ""}`} role="status" aria-live="polite">{msg}</div>;
}
