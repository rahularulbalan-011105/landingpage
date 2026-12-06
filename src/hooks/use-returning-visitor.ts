import { useEffect, useState } from "react";

const SEEN = "constructa_visited"; // remembered on this browser
const FIRST = "constructa_first_visit"; // lasts as long as this tab

/**
 * True when this browser has been here on an earlier visit. A reload during the
 * first visit still counts as the first visit.
 */
export function useReturningVisitor() {
  const [returning, setReturning] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(SEEN)) {
        localStorage.setItem(SEEN, "1");
        sessionStorage.setItem(FIRST, "1");
        return;
      }
      setReturning(!sessionStorage.getItem(FIRST));
    } catch {
      /* storage blocked: treat as a first visit */
    }
  }, []);

  return returning;
}
