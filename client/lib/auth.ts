import { supabase } from "./supabase";

const USER_KEY = "pqu-user";
const PUBLIC_PATHS = ["/", "/register", "/reset-password", "/update-password"];

if (typeof window !== "undefined") {
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session)
      localStorage.setItem(USER_KEY, JSON.stringify({ id: session.user.id, email: session.user.email }));
    else localStorage.removeItem(USER_KEY);
  });
}

export function getCurrentUser(): { id: string; email?: string } | null {
  if (typeof window === "undefined") return null;
  return JSON.parse(localStorage.getItem(USER_KEY) || "null");
}

export async function getValidAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token || null;
}

export async function checkAuthStatus() {
  return { isAuthenticated: Boolean(await getValidAccessToken()) };
}

export async function checkAuthAndRedirect() {
  const { pathname } = window.location;
  const signedIn = Boolean(await getValidAccessToken());
  if (signedIn && pathname === "/") window.location.href = "/home";
  if (!signedIn && !PUBLIC_PATHS.includes(pathname) && pathname.startsWith("/home"))
    window.location.href = "/";
}

export async function login(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return { success: true };
}

export async function register(
  displayName: string,
  email: string,
  password: string,
  passwordReenter: string,
) {
  if (!displayName || !email || !password) throw new Error("All fields are required");
  if (password !== passwordReenter) throw new Error("Passwords do not match");
  if (password.length < 6) throw new Error("Password must be at least 6 characters");

  const { data: available, error: checkError } = await supabase.rpc("username_available", {
    name: displayName,
  });
  if (checkError) throw new Error("Could not check the username");
  if (!available) throw new Error("That username is taken");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
      emailRedirectTo: `${window.location.origin}/?verified=true`,
    },
  });
  if (error) throw new Error(error.message);
  return { success: true, data };
}

export async function verifyEmail(token: string) {
  const { error } = await supabase.auth.verifyOtp({ token_hash: token, type: "email" });
  if (error) throw new Error("Email verification failed");
  return { success: true };
}

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/update-password`,
  });
  if (error) throw new Error("Could not send the reset email");
  return { success: true };
}

export async function updatePassword(accessToken: string, refreshToken: string, newPassword: string) {
  const session = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  if (session.error) throw new Error("This password reset link is invalid or has expired");
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
  return { success: true };
}

export async function logout() {
  await supabase.auth.signOut();
  localStorage.removeItem(USER_KEY);
  window.location.href = "/";
}
