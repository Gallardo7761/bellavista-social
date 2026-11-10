import { useEffect, useState } from "react";
import { getSession, subscribe } from "@/lib/session.js";

export function useSession() {
  const [current, setCurrent] = useState(getSession);
  useEffect(() => subscribe(() => setCurrent(getSession())), []);
  return current;
}
