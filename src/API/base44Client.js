import { supabase } from "../lib/supabaseClient";

const ADMIN_EMAILS = ["valaire.yann@gmail.com", "csala4226@gmail.com"];

function mapOrder(orderStr) {
  if (!orderStr) return { column: "updated_at", ascending: false };
  const descending = orderStr.startsWith("-");
  const raw = orderStr.replace("-", "");
  const column =
    raw === "updated_date" ? "updated_at" : raw === "created_date" ? "created_at" : raw;
  return { column, ascending: !descending };
}

export const db = {
  auth: {
    isAuthenticated: async () => {
      const { data } = await supabase.auth.getSession();
      return !!data.session;
    },
    me: async () => {
      const { data } = await supabase.auth.getUser();
      const user = data?.user;
      if (!user) return null;
      return {
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || "",
        role: ADMIN_EMAILS.includes(user.email) ? "admin" : "user",
      };
    },
    loginViaEmailPassword: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    logout: async (redirectUrl) => {
      await supabase.auth.signOut();
      if (redirectUrl) window.location.href = redirectUrl;
    },
    redirectToLogin: (returnUrl) => {
      window.location.href = `/connexion${returnUrl ? `?redirect=${encodeURIComponent(returnUrl)}` : ""}`;
    },
    register: async ({ email, password }) => {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
    },
    verifyOtp: async ({ email, otpCode }) => {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: otpCode,
        type: "signup",
      });
      if (error) throw error;
      return { access_token: data.session?.access_token };
    },
    setToken: () => {
      // Supabase gère déjà la session automatiquement, rien à faire ici
    },
    resendOtp: async (email) => {
      const { error } = await supabase.auth.resend({ type: "signup", email });
      if (error) throw error;
    },
    resetPasswordRequest: async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
    },
    resetPassword: async ({ newPassword }) => {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
    },
    loginWithProvider: () => {
      alert(
        "La connexion via Google/Apple/Facebook n'est pas disponible pour le moment. Utilise ton email et ton mot de passe."
      );
    },
  },

  entities: {
    Project: {
      list: async (orderStr, limit) => {
        const { column, ascending } = mapOrder(orderStr);
        let query = supabase.from("projects").select("*").order(column, { ascending });
        if (limit) query = query.limit(limit);
        const { data, error } = await query;
        if (error) throw error;
        return data;
      },
      get: async (id) => {
        const { data, error } = await supabase.from("projects").select("*").eq("id", id).single();
        if (error) throw error;
        return data;
      },
      create: async (payload) => {
        const { data, error } = await supabase.from("projects").insert(payload).select().single();
        if (error) throw error;
        return data;
      },
      update: async (id, payload) => {
        const { data, error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", id)
          .select()
          .single();
        if (error) throw error;
        return data;
      },
    },
  },

  integrations: {
    Core: {
      UploadFile: async () => ({ file_url: "" }),
    },
  },
};

export const base44 = db;
export default db;
