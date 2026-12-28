import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "./supabase";

// Who is signed in, and their team profile (role). A signed-in user without a profile has no access.
const SessionCtx = createContext(null);
export const useSession = () => useContext(SessionCtx);

export function SessionProvider({ children }) {
  const [state, setState] = useState({ loading: true, session: null, profile: null, recovery: false });

  const loadProfile = useCallback(async (session, recovery = false) => {
    if (!session) return setState({ loading: false, session: null, profile: null, recovery: false });
    const { data } = await supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
    setState((s) => ({ loading: false, session, profile: data || null, recovery: recovery || s.recovery }));
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => loadProfile(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") return loadProfile(session, true);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") setTimeout(() => loadProfile(session), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const value = {
    ...state,
    user: state.session?.user || null,
    isAdmin: state.profile?.role === "admin",
    name: state.profile?.full_name || state.session?.user?.email?.split("@")[0] || "",
    refresh: () => supabase.auth.getSession().then(({ data }) => loadProfile(data.session)),
    doneRecovery: () => setState((s) => ({ ...s, recovery: false })),
    signOut: () => supabase.auth.signOut(),
  };
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

// Records a line in the dashboard's recent activity. Never blocks the edit itself.
export async function logActivity(profile, action) {
  if (!profile) return;
  try {
    await supabase.from("activity").insert({ actor: profile.id, actor_name: profile.full_name || profile.email, action });
  } catch {
    // activity is a nice-to-have
  }
}

// The public site caches CMS content per browser tab; clear it so "View site" shows the latest edit.
export const clearSiteCache = () => {
  try {
    sessionStorage.removeItem("goju-cms-content");
  } catch {
    // storage blocked
  }
};
