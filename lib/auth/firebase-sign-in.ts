import "server-only";

type FirebaseSignInResponse = {
  idToken: string;
  refreshToken: string;
  expiresIn: string;
  localId: string;
  email: string;
};

type FirebaseSignInError = {
  error?: {
    message?: string;
  };
};

export async function signInWithFirebasePassword(
  email: string,
  password: string
): Promise<FirebaseSignInResponse> {
  const apiKey = process.env.FIREBASE_WEB_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Firebase web sign-in is not configured");
  }

  const url = new URL(
    "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword"
  );
  url.searchParams.set("key", apiKey);

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      returnSecureToken: true,
    }),
    cache: "no-store",
  });

  const body = (await res.json()) as FirebaseSignInResponse & FirebaseSignInError;
  if (!res.ok) {
    const message = body.error?.message ?? "Firebase sign-in failed";
    throw new Error(mapFirebaseAuthMessage(message));
  }
  if (!body.idToken) {
    throw new Error("Firebase did not return an ID token");
  }
  return body;
}

function mapFirebaseAuthMessage(code: string): string {
  switch (code) {
    case "EMAIL_NOT_FOUND":
    case "INVALID_PASSWORD":
    case "INVALID_LOGIN_CREDENTIALS":
      return "Invalid email or password";
    case "USER_DISABLED":
      return "This account has been disabled";
    case "TOO_MANY_ATTEMPTS_TRY_LATER":
      return "Too many attempts. Try again later.";
    default:
      return "Invalid email or password";
  }
}