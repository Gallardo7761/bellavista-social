import { useEffect, useState } from "react";
import { onChange } from "@/api/index.js";

export function useData(load, deps = []) {
  const [state, setState] = useState({ data: undefined, loading: true, error: null });

  useEffect(() => {
    let alive = true;
    const run = () => load().then(
      data => alive && setState({ data, loading: false, error: null }),
      error => alive && setState(s => ({ ...s, loading: false, error })),
    );
    run();
    const off = onChange(run);
    return () => {
      alive = false;
      off();
    };
  }, deps);

  return state;
}
