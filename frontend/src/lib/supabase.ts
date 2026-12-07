import { createClient, type Session } from "@supabase/supabase-js";

export type AuthSession = {
  accessToken: string;
  user: {
    email: string;
  };
};

const TEST_SESSION_KEY = "accountable.test-session";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

const client = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

function toAuthSession(session: Session | null): AuthSession | null {
  if (!session?.access_token || !session.user?.email) return null;
  return {
    accessToken: session.access_token,
    user: { email: session.user.email },
  };
}

function readTestSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(TEST_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "accessToken" in parsed &&
      "user" in parsed &&
      typeof (parsed as AuthSession).accessToken === "string" &&
      typeof (parsed as AuthSession).user?.email === "string"
    ) {
      return parsed as AuthSession;
    }
    return null;
  } catch {
    return null;
  }
}

const testListeners = new Set<(session: AuthSession | null) => void>();

function notifyTestListeners(session: AuthSession | null) {
  testListeners.forEach((listener) => listener(session));
}

export async function getSession(): Promise<AuthSession | null> {
  if (!client) return readTestSession();
  const { data } = await client.auth.getSession();
  return toAuthSession(data.session);
}

export async function getAccessToken(): Promise<string | null> {
  const session = await getSession();
  return session?.accessToken ?? null;
}

export async function signInWithPassword(email: string, password: string): Promise<{ error: string | null }> {
  if (!client) {
    if (!email.trim() || !password) {
      return { error: "Email and password are required." };
    }
    const session: AuthSession = {
      accessToken: `test-token:${email.trim()}`,
      user: { email: email.trim() },
    };
    localStorage.setItem(TEST_SESSION_KEY, JSON.stringify(session));
    notifyTestListeners(session);
    return { error: null };
  }

  const { error } = await client.auth.signInWithPassword({ email, password });
  return { error: error?.message ?? null };
}

export async function signOut(): Promise<void> {
  if (!client) {
    localStorage.removeItem(TEST_SESSION_KEY);
    notifyTestListeners(null);
    return;
  }
  await client.auth.signOut();
}

export function onAuthStateChange(callback: (session: AuthSession | null) => void): () => void {
  if (!client) {
    testListeners.add(callback);
    return () => {
      testListeners.delete(callback);
    };
  }
  const { data } = client.auth.onAuthStateChange((_event, session) => {
    callback(toAuthSession(session));
  });
  return () => {
    data.subscription.unsubscribe();
  };
}
