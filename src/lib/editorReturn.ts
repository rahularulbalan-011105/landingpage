import { supabase } from "@/integrations/supabase/client";
import { EDITOR_ORIGIN } from "@/lib/editorOrigin";

/**
 * Coming back to the editor after log-in / sign-up.
 *
 * The editor sends people here as /login?next=<editor page>. `next` is only
 * trusted when it points inside the editor (EDITOR_ORIGIN, path included), so
 * the login page can never be used to bounce someone to another site.
 */
export function safeEditorNext(next: string | undefined | null): string | null {
  if (!next) return null;
  try {
    const url = new URL(next);
    const base = new URL(EDITOR_ORIGIN);
    if (url.origin !== base.origin) return null;
    const root = base.pathname.replace(/\/+$/, "");
    if (root && url.pathname !== root && !url.pathname.startsWith(root + "/")) return null;
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

/**
 * Send this tab back to the editor page, signed in. The session rides in the URL
 * fragment (#cs=…) exactly as buildWorkspaceUrl does it; the editor reads it and
 * strips it on arrival.
 */
export async function returnToEditor(next: string): Promise<void> {
  let url = next;
  try {
    const { data } = await supabase.auth.getSession();
    const s = data.session;
    if (s?.access_token && s?.refresh_token) {
      const payload = btoa(JSON.stringify({ at: s.access_token, rt: s.refresh_token }));
      url += `#cs=${encodeURIComponent(payload)}`;
    }
  } catch {
    /* no session to hand over: the editor still opens */
  }
  window.location.href = url;
}
