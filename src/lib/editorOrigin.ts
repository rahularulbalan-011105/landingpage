/**
 * Where the Constructa 3D editor lives. Every link into the editor (the "Try it
 * free" buttons, the robot cards, dashboard projects and share links) is built
 * from this one value, so they all open the same editor build.
 *
 * Set VITE_EDITOR_ORIGIN to point the site at another editor deployment; it may
 * include a path (e.g. http://localhost:5173/Imaginarium for the editor's dev
 * server). Kept free of other imports so landing-page links don't pull in Supabase.
 */
export const EDITOR_ORIGIN = (
  (import.meta.env.VITE_EDITOR_ORIGIN as string | undefined) || "https://constructa.atumx.in"
).replace(/\/+$/, "");
