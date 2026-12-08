/** Set once someone has signed in on this browser; stays after they sign out. */
export const ACCOUNT_KEY = "constructa_has_account";

export function rememberAccount() {
  try {
    localStorage.setItem(ACCOUNT_KEY, "1");
  } catch {
    /* storage blocked: they are treated as new next time */
  }
}
