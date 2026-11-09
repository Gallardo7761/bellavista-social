import { useEffect, useState } from "react";
import { ROUTES } from "@/routes.js";

function readHash() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [id, arg] = path.split("/");
  return {
    route: ROUTES.find(r => r.id === id) || ROUTES[0],
    arg: arg ? decodeURIComponent(arg) : null,
    params: new URLSearchParams(query),
  };
}

export function useRoute() {
  const [state, setState] = useState(readHash);
  useEffect(() => {
    const onChange = () => {
      setState(readHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return state;
}

export const go = path => {
  location.hash = `#/${path}`;
};
