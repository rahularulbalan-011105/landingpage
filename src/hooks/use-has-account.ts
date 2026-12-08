import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { ACCOUNT_KEY } from "@/lib/account-marker";

/**
 * True when someone is signed in, or has signed in on this browser before
 * (AuthProvider leaves the marker). Only decides which buttons to show.
 */
export function useHasAccount() {
  const { user } = useAuth();
  const [known, setKnown] = useState(false);

  useEffect(() => {
    try {
      setKnown(localStorage.getItem(ACCOUNT_KEY) === "1");
    } catch {
      /* storage blocked: treat as new */
    }
  }, [user]);

  return Boolean(user) || known;
}
